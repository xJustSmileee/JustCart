# JustCart

Einkaufslisten-App für Android: Artikel aufschreiben oder anklicken, und JustCart rechnet aus, wo der ganze Einkauf am wenigsten kostet und wo ein einzelner Artikel gerade am günstigsten ist.

**Installieren:** Unter [Releases](https://github.com/xJustSmileee/JustCart/releases/latest) die Datei `JustCart.apk` aufs Handy laden und antippen. Danach holt sich die App neue Versionen der Oberfläche selbst.

**Webapp:** https://xjustsmileee.github.io/JustCart/ läuft in jedem Browser, auch am iPhone und PC. Dort gibt es keinen Preisalarm und keine Filialwahl.

## Woher die Preise kommen

| Laden | Quelle |
|---|---|
| ALDI Nord | Ganzes Sortiment mit Normalpreisen und Angeboten |
| Penny, Kaufland | Angebotsseiten |
| Rewe | gemeldete Preise und Kassenbons, dazu Wochenangebote eines Marktes, von Hand eingetragen (die Webseite lässt keine automatischen Abfragen zu) |
| Online-Shop eines Edeka-Markts in Rostock | günstigste Artikel je Ware (`src/liste.mjs`), füllen nur Lücken, weil der Shop meist rund 20 % teurer ist als das Regal |
| Online-Shop von Rewe | günstigste Artikel je Ware aus einer Liste des Nutzers (`src/liste.mjs`), gehen Kassenbons vor |
| Edeka, Marktkauf | Angebote der gewählten Filiale auf edeka.de |
| Lidl | Prospekt, Teil des Sortiments auf lidl.de, gemeldete Preise |
| Netto | Prospekt und gemeldete Preise |

Die Prospekte der letzten Monate (seit Juli 2026: Lidl, Penny, Netto, Kaufland, ALDI Nord) stammen aus einer [öffentlichen Sammlung](https://huggingface.co/datasets/VIEWVIEWVIEW/german-supermarkets-flyers). Übernommen werden nur Name, Packungsgröße, Preis und Zeitraum, und nur, wenn der Preis zum aufgedruckten Kilo- oder Literpreis passt (bei Ware ohne Grundpreis: zu einem üblichen Preis). Abgelaufene Angebote zählen nie im Vergleich. Steht nur ein Prozentwert dabei („-58 %“), wird der alte Preis daraus berechnet, aber nur, wenn genau ein Preis mit einer 9 am Ende passt.

Gemeldete Preise stammen von [Open Prices](https://prices.openfoodfacts.org) (Open Food Facts, Lizenz ODbL). Von dort kommen auch Preise aus öffentlich geteilten Kassenbons (`src/bons.mjs`); gespeichert werden nur Laden, Artikel, Preis und Datum. Die Android-App lädt alles direkt bei der Quelle. Für die Webapp holt GitHub die Preise zweimal am Tag (`.github/workflows/webapp.yml`), weil Browser die Ladenseiten nicht lesen dürfen. Geschätzt wird nichts: Fehlt ein Preis, steht das dabei, und der Artikel fehlt in der Summe des Ladens. Preise können je Filiale abweichen. JustCart gehört zu keinem dieser Läden.

Liste, eigene Preise und Kassenbon-Fotos bleiben auf dem Gerät. Nur wer nach dem Lesen auf „Mit allen teilen“ tippt, sendet Laden, Datum und die angehakten Artikel mit Preis. Die Android-App holt neue Prospekt-Preise zweimal am Tag von der Webapp.

## Aufbau

- `src/`: Oberfläche. `quellen.js` liest die Preisseiten, `waren.js` ist der Warenkatalog, `rechnen.js` vergleicht, `bon.js` liest Kassenbons, `kuerzel.js` ordnet abgekürzte Bon-Namen einer Ware zu
- `server/supabase.sql` richtet den Speicher für geteilte Kassenbons ein (nur Laden, Tag, Artikel, Menge und Preis, kein Konto, keine Gerätekennung)
- `src/prospekt.mjs` liest Preise aus dem Text von Prospekten, `src/sammeln.mjs` sammelt sie über die Wochen, `daten/prospekte.json` ist der Startbestand
- `justcart.update`: unterschriebene Oberfläche, die sich die App selbst holt
- `projekt/`: Android-App
- `test/`: `node test/bon.mjs` prüft die Rechenregeln, `node test/holen.mjs` prüft alle Preisquellen echt

## Neue Version veröffentlichen

1. In `src/` ändern und `app-version` in `src/index.html` erhöhen
2. `python src/bauen.py` ausführen (braucht den Signaturschlüssel, der nicht hier liegt)
3. Hochladen. Die Apps holen sich das Update beim nächsten Öffnen

Eine neue APK ist nur nötig, wenn sich `projekt/`, `src/ocr/` oder `src/zxing/` ändert. Dann `app-native` in `src/index.html` und `NATIV` in `Update.kt` erhöhen.

Fremde Bausteine: Tesseract.js und ZXing (beide Apache-2.0), Lizenztexte in `src/ocr/` und `src/zxing/`.
