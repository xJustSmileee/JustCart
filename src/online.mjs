// Preise aus dem Online-Shop eines Ladens eintragen: node src/online.mjs <Laden> <Textdatei> <Datum>
// Die Textdatei stammt von Shop-Seiten, die der Nutzer selbst geöffnet hat. Je Zeile: Name|Menge|Preis|A bei Angebot|Warengruppe oder feste Ware (wenn bekannt)
import fs from 'fs'; import vm from 'vm'; import {pathToFileURL} from 'url';
const c = vm.createContext({console, URL}); vm.runInContext(['quellen.js', 'waren.js', 'rechnen.js'].map(n => fs.readFileSync(new URL(n, import.meta.url), 'utf8')).join('\n') + ';globalThis.X={satz,cent,WAREN,preiseSetzen,treffer}', c);
const MARKE = /^(ja!|GUT ?& ?GÜNSTIG|EDEKA (?:Bio\+? ?Vegan|Bio|Herzstücke|zuhause|elkos|My Veggie)|EDEKA|elkos(?: [a-z]+)?|REWE (?:Beste Wahl|Bio|Feine Welt|Regional|to go|frei von)|REWE) /i;
/** Eine Zeile -> [Laden, Name, Marke, Menge, Einheit, Preis, Datum] oder null (Angebot oder unlesbar) */
export function zeile(k, z, d) {
  const [n, m = '', p = '', a, g] = z.split('|'); if (a || !p) return null; const b = (n.match(MARKE) || [])[1] || '';
  const s = c.X.satz(k, n.replace(MARKE, '').replace(/,?\s+\d+(?:,\d+)?\s?(?:g|kg|ml|l)$/i, ''), b, m.replace(/(\d)(?=[a-z])/gi, '$1 '), c.X.cent(p)); return s && [s.k, s.n, s.b, s.m, s.e, s.p, d, ...(g ? [g] : [])];
}
/** Neue Zeilen einrechnen: derselbe Artikel in derselben Größe wird ersetzt */
export const einrechnen = (alt, neu) => { const m = new Map(alt.map(z => [[z[0], z[2], z[1], z[3]].join('|').toLowerCase(), z])); for (const z of neu) m.set([z[0], z[2], z[1], z[3]].join('|').toLowerCase(), z); return [...m.values()]; };
if (process.argv[2] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , k, datei, tag] = process.argv; if (!/^\d{4}-\d\d-\d\d$/.test(tag)) throw new Error('Datum fehlt'); const ziel = new URL('../daten/online.json', import.meta.url), d = JSON.parse(fs.readFileSync(ziel));
  const l = fs.readFileSync(datei, 'utf8').split('\n').map(z => zeile(k, z, tag)).filter(Boolean); if (!l.length) throw new Error('keine Preise');
  c.X.preiseSetzen({a: {l: l.map(([k, n, b, m, e, p, , g], i) => ({k, n, b, m, e, p, [g && g.length > 2 ? 'w' : 'g']: g, i}))}}); const da = new Map(); for (const w of Object.values(c.X.WAREN)) for (const x of c.X.treffer({w: w.id, q: 1})) da.set(x.i, [...(da.get(x.i) || []), w.id]);
  l.forEach((z, i) => console.log(z[5], [z[2], z[1]].join(' ').trim(), z[3] + z[4], '>', (da.get(i) || ['-']).join(',')));
  d.l = einrechnen(d.l, l); fs.writeFileSync(ziel, `{"d":"${d.d}","l":[\n${d.l.map(z => JSON.stringify(z)).join(',\n')}\n]}\n`); console.log(k, l.length, 'gesamt', d.l.length);
}
