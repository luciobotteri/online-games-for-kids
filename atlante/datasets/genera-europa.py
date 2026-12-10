"""Converte il GeoJSON Natural Earth 5.1.2 in tracciati SVG per Atlante."""
import json
import math
import sys
from pathlib import Path

# ONU M49 (44 Stati europei) + Kosovo, Cipro e Turchia.
CODES = """
ALB AND AUT BEL BLR BGR BIH CHE CZE DEU DNK ESP EST FIN FRA GBR GRC HRV HUN
IRL ISL ITA LIE LTU LUX LVA MCO MDA MKD MLT MNE NLD NOR POL PRT ROU RUS
SMR SRB SVK SVN SWE UKR VAT KOS CYP TUR
""".split()
CYPRUS = {"CYN": "CYP", "CNM": "CYP"}
MICRO = {"VAT", "MCO", "SMR", "LIE"}
NAMES = {"MCO": "Monaco", "BIH": "Bosnia ed Erzegovina"}


def clip(ring, axis, limit, direction):
    """Taglia un anello a un meridiano o parallelo."""
    result = []
    previous = ring[-1]
    for current in ring:
        inside = (current[axis] - limit) * direction >= 0
        was_inside = (previous[axis] - limit) * direction >= 0
        if inside != was_inside:
            t = (limit - previous[axis]) / (current[axis] - previous[axis])
            result.append(tuple(a + t * (b - a) for a, b in zip(previous, current)))
        if inside:
            result.append(current)
        previous = current
    return result


def project(point):
    """Proiezione azimutale equivalente, centrata a 15° E e 53° N."""
    lon, lat = map(math.radians, point)
    lon -= math.radians(15)
    center = math.radians(53)
    k = math.sqrt(2 / (1 + math.sin(center) * math.sin(lat)
                       + math.cos(center) * math.cos(lat) * math.cos(lon)))
    return (k * math.cos(lat) * math.sin(lon),
            -k * (math.cos(center) * math.sin(lat)
                  - math.sin(center) * math.cos(lat) * math.cos(lon)))


def projected_polygons(geometry):
    polygons = geometry["coordinates"]
    if geometry["type"] == "Polygon":
        polygons = [polygons]
    for polygon in polygons:
        projected = []
        for ring in polygon:
            for axis, limit, direction in [(0, -26, 1), (0, 60, -1), (1, 33, 1), (1, 72, -1)]:
                if ring:
                    ring = clip(ring, axis, limit, direction)
            if len(ring) < 3:
                if not projected:
                    break
                continue
            projected.append([project(point) for point in ring])
        yield from projected


data = json.loads(Path(sys.argv[1]).read_text())
shapes = {code: [] for code in CODES}
names = {}
for feature in data["features"]:
    props = feature["properties"]
    original = props["ADM0_A3"]
    code = CYPRUS.get(original, original)
    if code not in shapes:
        continue
    if original == code:
        names[code] = NAMES.get(code, props["NAME_IT"])
    shapes[code].extend(projected_polygons(feature["geometry"]))

assert len(CODES) == len(set(CODES)) == 47 and all(shapes.values())
xs, ys = zip(*(point for rings in shapes.values() for ring in rings for point in ring))
scale = min(940 / (max(xs) - min(xs)), 576 / (max(ys) - min(ys)))
cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2


def svg_path(rings):
    paths = []
    for ring in rings:
        points = list(dict.fromkeys((round(500 + (x-cx)*scale, 3),
                                     round(310 + (y-cy)*scale, 3)) for x, y in ring))
        if len(points) >= 3:
            paths.append("M" + "L".join(f"{x:g},{y:g}" for x, y in points) + "Z")
    return "".join(paths)


# I microstati sono disegnati sopra i vicini per rendere selezionabile il loro contorno.
regions = [[names[code], svg_path(shapes[code]), code in MICRO]
           for code in sorted(CODES, key=lambda code: (code in MICRO, names[code].casefold()))]
assert all(region[1] for region in regions)
dataset = {"label": "Stati europei", "regions": regions}
print("globalThis.ATLANTE_EUROPA = " + json.dumps(dataset, ensure_ascii=False, separators=(",", ":")) + ";")
