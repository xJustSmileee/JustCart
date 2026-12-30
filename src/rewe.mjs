// Rewe-Angebote einer Woche eintragen: node src/rewe.mjs <Textdatei> <ab> <bis>
// Die Textdatei stammt von der Angebotsseite, die der Nutzer selbst geöffnet hat. Je Zeile: Name|Beschreibung|Preistext
import fs from 'fs'; import vm from 'vm'; import {pathToFileURL} from 'url';
const c = vm.createContext({console, URL}); vm.runInContext(fs.readFileSync(new URL('quellen.js', import.meta.url), 'utf8') + ';globalThis.X={satz,cent}', c);
const ART = /Frischkäse|Weichkäse|Schnittkäse|Hartkäse|Bergkäse|tiefgefroren|ganze Bohnen|gerieben|vegan|alkoholfrei/gi, OHNE = /Feuerwerk|Hitster|Glücksklee|Rosenstrauß|Wachsgießen|Stabfeuerzeug/i;
/** Kurze Namen so ergänzen, dass die App den Artikel erkennt */
const NAMEN = [[/^Zitrone$/, 'Zitronen'], [/^Blattclementinen$/, 'Clementinen mit Blatt'], [/^(Mövenpick Kaffee)$/, '$1 gemahlen'], [/Frites Original$/, 'Pommes frites Original'], [/^(McCain Golden Longs)$/, '$1 Pommes'], [/ natur oder (?:versch\. )?mariniert$/, ''], [/^Ben & Jerry’s Ice Cream(?! St)/, 'Ben & Jerry’s Eiscreme'], [/^(Heineken Premium) Beer$/, '$1 Bier'], [/^Römersalat$/, 'Romanasalat (Römersalat)']];
/** Eine Zeile -> [Name, Menge, Einheit, Preis, alter Preis] oder null (kein Preis, kein Artikel für die Einkaufsliste) */
export function zeile(z) {
  const [n0, d = '', p = ''] = z.split('|'), n = NAMEN.reduce((t, [r, e]) => t.replace(r, e), n0), pr = p.replace(/\+[\d.,]+ € REWE Bonus.*/, '').match(/([\d.]+,\d\d) €(?: statt ([\d.]+,\d\d) €)?/); if (!pr || OHNE.test(n)) return null;
  const art = [...new Set(d.match(ART) || [])].filter(x => !n.toLowerCase().includes(x.toLowerCase()));
  const s = c.X.satz('rewe', [n, ...art].join(', '), '', d.replace(/, zzgl\..*/, '').replace(/ausreichend für \d+ Liter/, '').replace(/,? ?\d+ g Abtropfgewicht/, ''), c.X.cent(pr[1]), {a: 1}); if (!s) return null; if (!s.m && /je (?:St\.|Bund)$/.test(d)) { s.m = 1; s.e = 'st'; }
  return [s.n, s.m, s.e, s.p, pr[2] ? c.X.cent(pr[2]) : 0, ...(/je 100 g$/.test(d) ? [1] : [])];
}
if (process.argv[2] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , datei, v, t] = process.argv, tag = /^\d{4}-\d\d-\d\d$/; if (!tag.test(v) || !tag.test(t)) throw new Error('ab und bis fehlen');
  const l = fs.readFileSync(datei, 'utf8').split('\n').map(zeile).filter(Boolean); if (l.length < 20) throw new Error('zu wenige Angebote');
  fs.writeFileSync(new URL('../daten/rewe.json', import.meta.url), `{"z":${Date.now()},"v":"${v}","t":"${t}","l":[\n${l.map(x => JSON.stringify(x)).join(',\n')}\n]}\n`); console.log('Rewe-Angebote', l.length, 'ohne Menge', l.filter(x => !x[1]).map(x => x[0]).join('; '));
}
