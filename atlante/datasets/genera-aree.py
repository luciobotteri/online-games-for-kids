"""Genera le mappe aggiuntive da Natural Earth 5.1.2 e dai confini ISTAT 2026."""
import argparse
import json
import math
from collections import defaultdict
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

import shapefile
from pyproj import CRS, Transformer
from shapely import make_valid, union_all
from shapely.geometry import box, shape
from shapely.ops import transform

AFRICA = """
DZA AGO BEN BWA BFA BDI CPV CMR CAF TCD COM COG COD DJI EGY GNQ ERI SWZ
ETH GAB GMB GHA GIN GNB CIV KEN LSO LBR LBY MDG MWI MLI MRT MUS MAR MOZ
NAM NER NGA RWA STP SEN SYC SLE SOM ZAF SDS SDN TZA TGO TUN UGA ZMB ZWE
"""
ASIA = """
AFG ARM AZE BHR BGD BTN BRN KHM CHN CYP GEO IND IDN IRN IRQ ISR JPN JOR
KAZ KWT KGZ LAO LBN MYS MDV MNG MMR NPL PRK OMN PAK PSX PHL QAT SAU SGP
KOR LKA SYR TWN TJK THA TLS TUR TKM ARE UZB VNM YEM
"""
NORTH_AMERICA = """
ATG BHS BRB BLZ CAN CRI CUB DMA DOM SLV GRD GTM HTI HND JAM MEX NIC PAN
KNA LCA VCT TTO USA
"""
SOUTH_AMERICA = "ARG BOL BRA CHL COL ECU GUY PRY PER SUR URY VEN"
OCEANIA = "AUS FJI KIR MHL FSM NRU NZL PLW PNG WSM SLB TON TUV VUT"

FRANCE = {
    "Alvernia-Rodano-Alpi": "01 03 07 15 26 38 42 43 63 69 73 74",
    "Borgogna-Franca Contea": "21 25 39 58 70 71 89 90",
    "Bretagna": "22 29 35 56",
    "Centro-Valle della Loira": "18 28 36 37 41 45",
    "Corsica": "2A 2B",
    "Grande Est": "08 10 51 52 54 55 57 67 68 88",
    "Alta Francia": "02 59 60 62 80",
    "Île-de-France": "75 77 78 91 92 93 94 95",
    "Normandia": "14 27 50 61 76",
    "Nuova Aquitania": "16 17 19 23 24 33 40 47 64 79 86 87",
    "Occitania": "09 11 12 30 31 32 34 46 48 65 66 81 82",
    "Paesi della Loira": "44 49 53 72 85",
    "Provenza-Alpi-Costa Azzurra": "04 05 06 13 83 84",
}
SPAIN = {
    "Andalusia": "AL CA CO GR H J MA SE",
    "Aragona": "HU TE Z",
    "Asturie": "O",
    "Isole Baleari": "PM",
    "Isole Canarie": "GC TF",
    "Cantabria": "S",
    "Castiglia-La Mancia": "AB CR CU GU TO",
    "Castiglia e León": "AV BU LE P SA SG SO VA ZA",
    "Catalogna": "B GI L T",
    "Comunità Valenciana": "A CS V",
    "Estremadura": "BA CC",
    "Galizia": "C LU OR PO",
    "Comunità di Madrid": "M",
    "Regione di Murcia": "MU",
    "Navarra": "NA",
    "Paesi Baschi": "BI SS VI",
    "La Rioja": "LO",
    "Ceuta": "CE",
    "Melilla": "ML",
}
NAMES = {
    "AFG": "Afghanistan", "CIV": "Costa d’Avorio", "COG": "Repubblica del Congo",
    "COD": "Repubblica Democratica del Congo", "GMB": "Gambia", "MUS": "Mauritius",
    "PSX": "Palestina", "SDS": "Sud Sudan", "SWZ": "Eswatini",
    "TWN": "Taiwan", "VCT": "Saint Vincent e Grenadine",
}
ITALIAN_LABELS = {
    "Valle d'Aosta/Vallée d'Aoste": "Valle d’Aosta",
    "Trentino-Alto Adige/Südtirol": "Trentino-Alto Adige",
}


def features(path):
    return json.loads(path.read_text(encoding="utf-8"))["features"]


def polygons(geometry):
    if geometry.is_empty:
        return
    if geometry.geom_type == "Polygon":
        yield geometry
    elif geometry.geom_type in {"GeometryCollection", "MultiPolygon"}:
        for part in geometry.geoms:
            yield from polygons(part)


def country_units(countries, codes):
    merges = {"SOM": ["SOL"], "CYP": ["CYN", "CNM"], "CHN": ["HKG", "MAC"]}
    units = {}
    for code in codes.split():
        name, geometry = countries[code]
        if code in merges:
            geometry = union_all([geometry, *(countries[unit][1] for unit in merges[code])])
        if code == "USA":
            # Alaska, incluse le Aleutine, e gli Stati contigui. Hawaii è nel quiz USA.
            geometry = union_all([p for p in polygons(geometry) if p.bounds[3] > 30 or p.bounds[0] > -140])
        units[name] = geometry
    return units


def projected_dataset(label, units, count, center, description, context=(), source="natural-earth"):
    projection = CRS.from_proj4(
        f"+proj=laea +lon_0={center[0]} +lat_0={center[1]} +datum=WGS84 +units=m"
    )
    project = Transformer.from_crs("EPSG:4326", projection, always_xy=True).transform
    assert len(units) == count, (label, len(units), count)
    projected = [(name, transform(project, unit)) for name, unit in units.items()]
    background = [transform(project, geom) for geom in context]
    limits = [geom.bounds for _, geom in projected] + [geom.bounds for geom in background]
    west, south = (min(b[i] for b in limits) for i in (0, 1))
    east, north = (max(b[i] for b in limits) for i in (2, 3))
    scale = min(932 / (east - west), 554 / (north - south))
    mid_x, mid_y = (west + east) / 2, (south + north) / 2

    def ring_path(ring, precision):
        points = []
        for x, y in ring.coords:
            p = (round(500 + (x - mid_x) * scale, precision),
                 round(310 - (y - mid_y) * scale, precision))
            if not points or p != points[-1]:
                points.append(p)
        if points[0] == points[-1]:
            points.pop()
        if len(set(points)) < 3:
            return ""
        return "M" + "L".join(f"{x:g},{y:g}" for x, y in points) + "Z"

    def svg_geometry(geometry, micro=False):
        result = []
        for polygon in polygons(geometry):
            external = ring_path(polygon.exterior, 3 if micro else 1)
            if external:
                result.extend([external, *(ring_path(r, 2) for r in polygon.interiors)])
        return "".join(result)

    regions = []
    for name, geometry in projected:
        main = max(polygons(geometry), key=lambda p: p.area)
        micro = main.area * scale**2 < 65
        path = svg_geometry(geometry, micro)
        assert path, (label, name)
        marker = None
        if micro:
            p = main.representative_point()
            marker = [round(500 + (p.x - mid_x) * scale, 3),
                      round(310 - (p.y - mid_y) * scale, 3)]
        regions.append([name, path, False, marker] if marker else [name, path])
    regions.sort(key=lambda r: (len(r) == 4, r[0].casefold()))
    return {"label": label, "description": description, "source": source, "regions": regions,
            "context": [svg_geometry(geom) for geom in background]}


def subdivisions(admin, code, groups=None):
    if groups:
        names = {code[:2] + "-" + part: name for name, parts in groups.items()
                 for part in parts.split()}
        # Il primo codice Natural Earth corrisponde al codice paese ISO per questi dataset.
        assert names.keys() <= {p["iso_3166_2"] for p, _ in admin[code]}
    result = defaultdict(list)
    for props, geometry in admin[code]:
        iso = props["iso_3166_2"]
        if groups and iso not in names:
            continue
        if code == "AUS" and iso not in {"AU-WA", "AU-NT", "AU-SA", "AU-QLD", "AU-NSW", "AU-VIC", "AU-TAS", "AU-ACT"}:
            if iso == "AU-X03~":
                result["Tasmania"].append(geometry)
            continue
        if code == "MEX" and not props["name"]:
            continue
        name = (names[iso] if groups else props["name_it"] or props["name"]).strip()
        if code == "AUS" and iso == "AU-NSW":
            name = "Nuovo Galles del Sud"
        result[name].append(geometry)
    return {name: union_all(geoms) for name, geoms in result.items()}


def italian_regions(path):
    with ZipFile(path) as archive:
        base = "Reg01012026_g/Reg01012026_g_WGS84"
        with shapefile.Reader(shp=BytesIO(archive.read(base + ".shp")),
                              dbf=BytesIO(archive.read(base + ".dbf"))) as reader:
            inverse = Transformer.from_crs(CRS.from_wkt(archive.read(base + ".prj").decode()),
                                           "EPSG:4326", always_xy=True)
            return {ITALIAN_LABELS.get(row.record.DEN_REG.strip(), row.record.DEN_REG.strip()):
                    transform(inverse.transform, shape(row.shape.__geo_interface__))
                    for row in reader.iterShapeRecords()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("admin0", type=Path)
    parser.add_argument("admin1", type=Path)
    parser.add_argument("istat_zip", type=Path)
    args = parser.parse_args()
    countries = {}
    for feature in features(args.admin0):
        props = feature["properties"]
        code = props["ADM0_A3"]
        name = NAMES.get(code, props["NAME_IT"] or props["ADMIN"])
        countries[code] = (name, make_valid(shape(feature["geometry"])))

    continental = [
        projected_dataset("Africa", country_units(countries, AFRICA), 54, (19, 3),
                          "54 Stati membri dell’ONU. Il Sahara Occidentale è visibile come area di contesto. "
                          "Il Somaliland fa parte della risposta Somalia.",
                          [countries["SAH"][1]]),
        projected_dataset("Asia", country_units(countries, ASIA), 49, (85, 32),
                          "Gli Stati della regione Asia ONU M49 più Taiwan. Palestina è inclusa. "
                          "La Russia è nel quiz Europa. Cipro e Turchia compaiono anche in Europa."),
        projected_dataset("Nord America, Centro America e Caraibi", country_units(countries, NORTH_AMERICA),
                          23, (-99, 45),
                          "23 Stati indipendenti. La Groenlandia è visibile come area di contesto. "
                          "Le Hawaii compaiono nel quiz Stati USA.", [countries["GRL"][1]]),
        projected_dataset("Sud America", country_units(countries, SOUTH_AMERICA), 12, (-61, -22),
                          "I 12 Stati indipendenti. La Guyana francese appare come area di contesto.",
                          [countries["FRA"][1].intersection(box(-56, 1, -50, 7))]),
        projected_dataset("Oceania", country_units(countries, OCEANIA), 14, (165, -12),
                          "I 14 Stati membri dell’ONU della regione Oceania. "
                          "Le isole più piccole hanno un indicatore sulla mappa."),
    ]

    admin = defaultdict(list)
    for feature in features(args.admin1):
        props = feature["properties"]
        code = props["adm0_a3"]
        if code in {"FRA", "DEU", "ESP", "CAN", "BRA", "AUS", "MEX", "JPN"}:
            admin[code].append((props, make_valid(shape(feature["geometry"]))))
    national = [projected_dataset("Regioni italiane", italian_regions(args.istat_zip), 20, (12, 42),
                                  "Le 20 regioni, su confini amministrativi ISTAT al 1° gennaio 2026.",
                                  source="istat")]
    for code, label, count, center, description, groups in [
        ("FRA", "Regioni della Francia metropolitana", 13, (3, 46), "Le 13 regioni metropolitane, Corsica inclusa.", FRANCE),
        ("DEU", "Länder della Germania", 16, (10, 51), "I 16 Länder tedeschi, incluse le città-Stato.", None),
        ("ESP", "Comunità e città autonome della Spagna", 19, (-6, 39),
         "Le 17 comunità autonome più le città autonome di Ceuta e Melilla.", SPAIN),
        ("CAN", "Province e territori del Canada", 13, (-97, 60), "10 province e 3 territori.", None),
        ("BRA", "Stati del Brasile", 27, (-52, -14), "26 Stati più il Distretto Federale.", None),
        ("MEX", "Stati del Messico", 32, (-102, 24), "31 Stati più Città del Messico.", None),
        ("AUS", "Stati e territori dell’Australia", 8, (134, -26),
         "6 Stati più Territorio del Nord e Territorio della Capitale Australiana.", None),
        ("JPN", "Prefetture del Giappone", 47, (137, 36), "Le 47 prefetture, comprese Tokyo e Hokkaido.", None),
    ]:
        national.append(projected_dataset(label, subdivisions(admin, code, groups), count, center, description))

    collections = {"continental": continental, "national": national}
    print("globalThis.ATLANTE_AREE = " + json.dumps(collections, ensure_ascii=False, separators=(",", ":")) + ";")


if __name__ == "__main__":
    main()
