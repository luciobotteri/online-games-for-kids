# Atlante 2.0

## Giocare

- **Mac o PC** — apri `Atlante-v2.html` in un browser. L’HTML include tutti i dataset e funziona anche offline.
- **iPhone** — estrai tutto lo ZIP sul Mac. Collega iPhone e Mac alla stessa rete Wi‑Fi. Sul Mac apri `Avvia-su-iPhone.command` e lascia aperta la finestra. Su iPhone digita in Safari l’indirizzo `http://…` che compare. Premi Ctrl+C sul Mac per terminare. Il Mac deve avere Python 3. Da Terminale, puoi anche entrare nella cartella estratta ed eseguire `python3 avvia-rete.py`.
- **Altri dispositivi** — puoi servire il solo `Atlante-v2.html` da un normale hosting web statico e aprire il suo URL.

Il cambio di area avvia una nuova partita. Lo zoom funziona con i pulsanti, la rotellina o due dita. Trascina per spostare la mappa. I feedback aptici usano la vibrazione dove disponibile. Safari su iPhone generalmente usa i soli feedback visivi. L’opzione delle risposte esatte in verde è attiva di default.

## Aree e domande

| Continenti e aree | Domande | Regioni e altre suddivisioni | Domande |
| --- | ---: | --- | ---: |
| Stati USA | 50 | Regioni italiane | 20 |
| Stati europei | 47 | Regioni della Francia metropolitana | 13 |
| Europa semplificata | 25 | Länder della Germania | 16 |
| Africa | 54 | Comunità e città autonome della Spagna | 19 |
| Asia | 49 | Province e territori del Canada | 13 |
| Nord America, Centro America e Caraibi | 23 | Stati del Brasile | 27 |
| Sud America | 12 | Stati del Messico | 32 |
| Oceania | 14 | Stati e territori dell’Australia | 8 |
| | | Prefetture del Giappone | 47 |

Per ogni mappa, **Quali aree sono incluse?** mostra il criterio e l’elenco delle risposte. Alcune mappe mostrano in grigio territori di contesto. I piccoli indicatori aiutano a selezionare le isole o le aree di superficie ridotta.

### Europa

**Stati europei** contiene i 44 Stati europei della classificazione statistica ONU M49, con il Vaticano, più Kosovo, Cipro e Turchia. Il ritaglio da 26° O a 60° E e da 33° N a 72° N mostra la parte di Russia e Turchia nell’inquadratura. Ai fini del gioco, le aree di Cipro, Cipro del Nord e della zona cuscinetto corrispondono alla stessa risposta.

**Europa semplificata** propone Austria, Belgio, Croazia, Danimarca, Finlandia, Francia, Germania, Grecia, Irlanda, Islanda, Italia, Norvegia, Paesi Bassi, Polonia, Portogallo, Regno Unito, Repubblica Ceca, Romania, Russia, Serbia, Spagna, Svezia, Svizzera, Ucraina e Ungheria. Gli altri 22 Stati della mappa completa rimangono in grigio.

### Fonti

- [Classificazione ONU M49](https://unstats.un.org/unsd/methodology/m49/).
- [Natural Earth 5.1.2, confini Admin 0 e Admin 1 a scala 1:10 milioni](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/). Natural Earth rappresenta i confini di fatto. Per Francia e Spagna i confini sono aggregati rispettivamente da dipartimenti e province. Per l’Australia sono incluse le otto suddivisioni principali.
- [ISTAT, confini delle unità amministrative a fini statistici, 1° gennaio 2026](https://www.istat.it/notizia/confini-delle-unita-amministrative-a-fini-statistici-al-1-gennaio-2018-2/), versione generalizzata, CC BY 4.0. Le geometrie regionali sono state riproiettate per la mappa del quiz.
- USA, tracciati della mappa originale di Atlante 2.0, con Alaska e Hawaii nei riquadri cartografici.

## Sorgenti e ricostruzione

`index.html` e `stile.css` definiscono l’interfaccia. `motore.js` gestisce domande, tentativi e punteggio. `mappa.js` gestisce tracciati SVG, selezione, zoom e spostamento. `app.js` collega interfaccia e motore. I file in `datasets/` contengono le geometrie già proiettate, i nomi e il catalogo.

Per ricostruire il file autonomo esegui `python3 crea-html.py`. I sorgenti includono i dataset pronti, quindi puoi compilare senza connessione.

Per aggiornare le geometrie aggiuntive, procurati i GeoJSON Natural Earth 5.1.2 [Admin 0](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries.geojson) e [Admin 1](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_1_states_provinces.geojson) e lo [ZIP ISTAT](https://www.istat.it/storage/cartografia/confini_amministrativi/generalizzati/2026/Limiti01012026_g.zip). Il generatore richiede i pacchetti Python `pyshp`, `pyproj` e `shapely`:

```sh
python3 datasets/genera-aree.py admin0.geojson admin1.geojson Limiti01012026_g.zip > datasets/altre-aree.js
python3 datasets/genera-europa.py admin0.geojson > datasets/europa.js
python3 crea-html.py
```
