// Produktliste eines Ladens (CSV) auswählen: node src/liste.mjs <Laden> <Datei.csv> <Ziel.txt> [je Ware]   danach: node src/online.mjs <Laden> <Ziel.txt> <Datum>
// Übernommen werden nur die günstigsten Artikel je Ware der App. Angebote und Zeilen, bei denen Menge und Grundpreis nicht zusammenpassen, bleiben draußen.
import fs from 'fs'; import vm from 'vm';
import {zeile} from './online.mjs';
const c = vm.createContext({console, URL}); vm.runInContext(['quellen.js', 'waren.js', 'rechnen.js'].map(n => fs.readFileSync(new URL(n, import.meta.url), 'utf8')).join('\n') + ';globalThis.X={WAREN,preiseSetzen,treffer}', c);
const [, , laden, datei, ziel, je = 5] = process.argv, zahl = s => +s.replace(/\./g, '').replace(',', '.');
const [kopf, ...r] = fs.readFileSync(datei, 'utf8').replace(/^\ufeff/, '').split(/\r?\n/).filter(Boolean).map(z => z.split(';')), sp = n => kopf.indexOf(n);
const N = sp('Produktname'), M = sp('Packungsgröße'), P = sp('Preis'), G = sp('Grundpreis'), A = sp('Angebot_bis'), T = sp('Abrufdatum'); const H = sp('Hauptkategorie');
const GRUPPE = {'Obst & Gemüse': 'og', 'Backwaren, Cerealien & Aufstriche': 'br', 'Käse, Eier & Molkerei': 'mi', 'Fleisch, Wurst & Fisch': 'fl', 'Tiefkühlkost': 'tk', 'Süßes & Salziges': 'sn', 'Getränke & Genussmittel': 'ge', 'Kaffee, Tee & Kakao': 'ge', 'Drogerie & Gesundheit': 'dr', 'Tierbedarf': 'ti', 'Baby & Kind': 'ti', 'Küche & Haushalt': 'ha', 'Haus & Freizeit': 'ha', 'Fertiggerichte & Konserven': 'vo', 'Öle, Soßen & Gewürze': 'vo', 'Kochen & Backen': 'vo'}; for (const g of 'og br mi fl tk sn ge dr ti ha vo'.split(' ')) GRUPPE[g] = g;
/** Papier zählt in Rollen oder Päckchen, bei Tüchern und Binden zählt jedes Stück */
const menge = (n, m) => m.replace(/^.*Stück ca\. /, '').replace(/^(\d+)x(\d+) Stück$/, (_, a, b) => (/Toilettenpapier|Küchent|Taschent|Zewa/.test(n) ? a : a * b) + ' Stück');
const name = n => n.replace(/(?:_x[0-9A-F]{4})+_/g, '').replace(/,?\s+(?:ca\. ?)?(?:\d+x)?\d+(?:[.,]\d+)?\s?(?:g|kg|ml|l)$/i, '').replace(/,? (?:für|ergibt|f\+r|g|kg)$/, '').replace(/ (\d+) Stück \1 Stück$/, ' $1 Stück').replace(/ 1 Stück$/, '').replace(/ \d+x\d+(?: Blatt)?$/, '').trim();
let an = 0, krumm = 0; const l = [];
for (const z of r) {
  if (z.length !== kopf.length) throw new Error('Spalten: ' + z.join(';')); if (z[A]) { an++; continue; }
  const m = menge(z[N], z[M]), ab = z[H].split(' | ')[0], fw = c.X.WAREN[ab] ? ab : '', gr = fw ? c.X.WAREN[ab].g : GRUPPE[ab]; if (!gr) throw new Error('Abteilung: ' + z[H]); z[N] = name(z[N]);
  const g = z[G].match(/^1 (?:kg|l) = ([\d.,]+)/), s = zeile(laden, [z[N], m, z[P]].join('|'), z[T]); if (!s) continue;
  if (g && s[4] !== 'st' && Math.abs(s[5] / s[3] * 10 - zahl(g[1])) > zahl(g[1]) * .03 + .02) { krumm++; continue; }
  l.push({roh: [z[N], m, z[P], '', fw || gr].join('|'), ...(fw ? {w: fw} : {}), g: gr, k: laden, n: s[1], b: s[2], m: s[3], e: s[4], p: s[5], i: l.length});
}
// Diese Waren liegen im Laden in einer anderen Abteilung als in der App: fest zuordnen
const FEST = 'maultaschen tortellini blaetterteig pizzateig laugenbrezel kaffeefilter pinsa spargel tzatziki trinkmahlzeit proteinpulver rinderrouladen butterschmalz hering lasagne roesti'.split(' ');
for (const x of l) { if (x.w) continue; const w = x.g === 'tk' && /Hähnchenschnitzel/i.test(x.n) ? 'paniertesschnitzel' : x.g === 'vo' && /^Lasagne$|Lasagneplatten/i.test(x.n) ? 'lasagneplatten' : /Taschentücher/.test(x.n) && x.m > 45 ? 'kosmetiktuecher' : ''; if (w) { x.w = w; x.roh = x.roh.replace(/\w+$/, w); } }
c.X.preiseSetzen({a: {l: l.map(x => ({...x, g: undefined}))}}); for (const w of FEST) for (const x of c.X.treffer({w, q: 1})) if (!l[x.i].w) { l[x.i].w = w; l[x.i].roh = l[x.i].roh.replace(/\w+$/, w); }
c.X.preiseSetzen({a: {l}}); const nimm = new Set(); let leer = [];
for (const w of Object.values(c.X.WAREN)) {
  const t = c.X.treffer({w: w.id, q: 1}).sort((a, b) => a.p / a.m - b.p / b.m); if (!t.length) leer.push(w.id);
  const wahl = t.slice(0, je); for (const x of wahl) nimm.add(x.i); console.log(w.id, t.length, '>', wahl.map(x => `${x.b} ${x.n} ${x.m}${x.e} ${x.p}`.trim()).join(' ; '));
}
fs.writeFileSync(ziel, [...nimm].sort((a, b) => a - b).map(i => l[i].roh).join('\n'));
console.log('OHNE', leer.join(' ')); console.log('gesamt', r.length, 'Angebote', an, 'krumm', krumm, 'lesbar', l.length, 'gewählt', nimm.size);
