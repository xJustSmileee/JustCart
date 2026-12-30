// Sammelt Prospektpreise über die Wochen. Ergebnis: daten/prospekte.json (Startbestand) und web/prospekte.json
// Prospekt-PDFs: öffentliche Sammlung auf Hugging Face. Geladen wird nur der Text, nicht die Bilder; übernommen werden nur Name, Größe und Preis.
import fs from 'fs'; import vm from 'vm'; import {seiteLesen, dauerhaft, zeitraum, ausProzent} from './prospekt.mjs';
const ORT = 'https://huggingface.co/', SATZ = 'datasets/VIEWVIEWVIEW/german-supermarkets-flyers', KOPF = {'User-Agent': 'JustCart/1.0'};
export const ORDNER = {lidl: 'lidl', penny: 'penny', 'netto-markendiscount': 'netto', kaufland: 'kauf', 'aldi-nord': 'nord'}, FORM = 1, TAGE = 200;
const c = vm.createContext({console, URL}); vm.runInContext(['quellen.js', 'waren.js'].map(n => fs.readFileSync(new URL(n, import.meta.url), 'utf8')).join('\n') + ';globalThis.X={WAREN,passt,falten,tagIso}', c); const {WAREN, passt, falten, tagIso} = c.X;
const plus = (t, n) => { const d = new Date(t + 'T12:00'); d.setDate(d.getDate() + n); return tagIso(d); };
const KEIN = /parkside|livarno|silvercrest|crivit|esmara|lupilu|ernesto|crofton|home creation|novitesse|up2fashion|workzone|gardenline|ferrex|lampe|leuchte|batterie|akku|kabel|lack\b|farbe|motoroel|scheiben(reiniger|frost)|frostschutz|silikon|kleber|feuerwerk|rakete|brennholz|briketts|kerze|pflanz|blumen(erde|strauss)|erde\b|duenger|spielzeug|puzzle|koffer|streusalz|kamin|pellets|futterhaus|matratze|kissen|wurmkur|topf\/|pfanne$/;
/** Montag und Samstag der Woche aus dem Dateinamen (kw53_2026_…) */
export function woche(datei) {
  let m = datei.match(/(\d\d)_(\d\d)_(20\d\d)_(\d\d)_(\d\d)_(20\d\d)/); if (m) return [`${m[3]}-${m[2]}-${m[1]}`, `${m[6]}-${m[5]}-${m[4]}`];
  m = datei.match(/(20\d\d)_(\d\d)_(\d\d)_(20\d\d)_(\d\d)_(\d\d)/); if (m) return [`${m[1]}-${m[2]}-${m[3]}`, `${m[4]}-${m[5]}-${m[6]}`];
  m = datei.match(/kw(\d\d)_(20\d\d)/); if (!m) return null; const d = new Date(+m[2], 0, 4, 12); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + (+m[1] - 1) * 7); const mo = tagIso(d); return [mo, plus(mo, 5)];
}
/** Ein Prospekt -> geprüfte Lebensmittel und Haushaltswaren mit Zeitraum */
export function auswerten(k, datei, seiten) {
  const w = woche(datei), aus = []; if (!w) return aus;
  // Penny und Netto drucken den Zeitraum auf die Seiten; er zählt mehr als der Tag, an dem jemand die Datei gespeichert hat
  const ganz = /\d\d_\d\d_20\d\d_\d\d_\d\d|20\d\d_\d\d_\d\d_20/.test(datei) ? w : zeitraum(seiten, w[0]) || w, fest = /dauerhaft/.test(datei);
  for (const s of seiten) {
    const z = zeitraum([s], w[0]), [v, t] = z && z[0] >= plus(ganz[0], -1) && z[1] <= plus(ganz[1], 8) ? z : ganz, d = fest || dauerhaft(s);
    for (const o of seiteLesen(s)) {
      const p = o.p || o.x, f = falten(o.b + ' ' + o.n); if (p > 4000 || p < 9 || KEIN.test(f)) continue;
      const passend = Object.values(WAREN).filter(w => passt(w, f, '', falten(o.n))); // Ohne Rechenprobe nur bekannte Waren zu einem glaubhaften Preis
      if (o.u && !passend.some(w => (w.e === 'st') === (o.e === 'st') && (r => r > .35 && r < 3)(p / o.m / (w.r / w.m)))) continue;
      if (o.e === 'st' && !passend.length) continue;
      aus.push({k, n: o.n, b: o.b, m: o.m, e: o.e, p: o.p, x: o.x || 0, v, t, s: o.s && !o.uvp ? o.s : o.pz && o.p ? ausProzent(o.p, o.pz) : 0, fest: d && !o.s});
    }
  }
  return aus;
}
/** Neue Funde in den Bestand einrechnen. Zeilen wie in prospektLesen (quellen.js). */
export function einrechnen(bestand, funde) {
  const m = new Map(bestand.map(z => [[z[0], falten(z[2] + ' ' + z[1]).replace(/[^a-z0-9]/g, ''), z[3]].join('|'), z])), gruppe = new Map();
  for (const f of funde) { const s = [f.k, falten(f.b + ' ' + f.n).replace(/[^a-z0-9]/g, ''), f.m].join('|'), g = s + '|' + f.t; if (!gruppe.has(g)) gruppe.set(g, {s, l: []}); gruppe.get(g).l.push(f); }
  // Regionale Ausgaben: Der häufigste Preis zählt, bei Gleichstand der höhere, damit nichts zu günstig aussieht
  const haupt = l => { const n = {}; l.forEach(x => n[x] = (n[x] || 0) + 1); return +Object.entries(n).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0]; };
  for (const {s, l} of [...gruppe.values()].sort((a, b) => a.l[0].t < b.l[0].t ? -1 : 1)) {
    const f = l[0], fest = l.some(x => x.fest), ps = l.map(x => x.p).filter(Boolean), p = ps.length ? haupt(ps) : 0, xs = l.map(x => x.x).filter(Boolean), x = xs.length ? haupt(xs) : 0, ss = l.map(x => x.s).filter(Boolean), alt = fest ? p : ss.length ? haupt(ss) : 0;
    let z = m.get(s); if (!z) { z = [f.k, f.n, f.b, f.m, f.e, 0, '', '', 0, 0, 0, '', 0]; m.set(s, z); }
    if (!fest && f.t >= z[7]) { const gleich = z[7] && f.v <= z[7]; if (!gleich) z[9]++; if (p || !gleich || z[5] <= x) z[5] = p; /* gleiche Woche, Webseite nennt nur den App-Preis: Preis ohne App behalten */ z[6] = f.v; z[7] = f.t; z[12] = x; } else if (!fest && f.t < z[6]) z[9]++;
    if (!fest && p && (!z[8] || p < z[8])) z[8] = p;
    if (alt && f.v >= z[11]) { z[10] = alt; z[11] = f.v; }
  }
  const ab = plus(tagIso(new Date()), -TAGE); return [...m.values()].filter(z => z[7] > ab || z[11] > ab);
}
/** Text eines PDFs mit Positionen. Es wird nur geladen, was für den Text nötig ist. */
export async function pdfText(pfad) {
  const pdf = await import('pdfjs-dist/legacy/build/pdf.mjs'), k = await fetch(ORT + SATZ + '/resolve/main/' + pfad, {method: 'HEAD', headers: KOPF, signal: AbortSignal.timeout(20000)}); if (!k.ok) throw new Error('HTTP ' + k.status);
  const d = await pdf.getDocument({url: k.url, httpHeaders: KOPF, disableAutoFetch: true, disableStream: true, rangeChunkSize: 262144, verbosity: 0, isEvalSupported: false}).promise, S = []; let nr = 1;
  await Promise.all(Array.from({length: 8}, async () => { while (nr <= d.numPages) { const i = nr++, p = await d.getPage(i), v = p.getViewport({scale: 1}), t = await p.getTextContent(); S[i - 1] = {w: v.width, h: v.height, i: t.items.filter(x => x.str.trim()).map(x => { const [a, b, , , X, Y] = x.transform; return {t: x.str, x: Math.round(X - v.viewBox[0]), y: Math.round(v.height - (Y - v.viewBox[1])), g: Math.round(Math.hypot(a, b) * 10) / 10, b: Math.round(x.width), r: Math.abs(b) > .05 ? 1 : 0}; })}; p.cleanup(); } }));
  await d.destroy(); return S;
}
/** Neue Prospekte lesen und laufende Webseiten-Angebote (für den Verlauf) dazunehmen */
export async function sammeln(alt, web = [], hoechstens = 14) {
  const da = new Set(alt.gelesen), neu = [], ab = plus(tagIso(new Date()), -21); let l = [...alt.l];
  await Promise.all(Object.entries(ORDNER).map(async ([o]) => { try { const r = await fetch(`${ORT}api/${SATZ}/tree/main/${o}?limit=1000`, {headers: KOPF, signal: AbortSignal.timeout(20000)}); if (!r.ok) throw new Error('HTTP ' + r.status); for (const x of await r.json()) { const w = woche(x.path.split('/')[1] || ''), id = kennung(x.path); if (w && w[1] >= ab && !da.has(id)) { da.add(id); neu.push(x.path); } } } catch (e) { console.log(`::warning::Prospekte ${o}: ${e.message}`); } }));
  const gelesen = new Set(alt.gelesen), los = neu.sort().reverse().slice(0, hoechstens); let i = 0; const funde = [];
  await Promise.all([0, 1, 2].map(async () => { while (i < los.length) { const p = los[i++]; try { const f = auswerten(ORDNER[p.split('/')[0]], p.split('/')[1], await Promise.race([pdfText(p), new Promise((_, n) => setTimeout(() => n(new Error('zu langsam')), 90000))])); funde.push(...f); gelesen.add(kennung(p)); console.log('Prospekt', p, f.length); } catch (e) { console.log(`::warning::${p}: ${e.message}`); } } }));
  const h = tagIso(new Date()); l = einrechnen(l, funde.concat(web.filter(x => x.a && !x.d && x.n && x.m && !(x.v > h)).map(x => ({k: x.k, n: x.n, b: x.b, m: x.m, e: x.e, p: x.p, x: x.x || 0, v: x.v || h, t: x.t || h, s: 0}))));
  return {f: FORM, z: Date.now(), gelesen: [...gelesen], l};
}
/** Derselbe Prospekt liegt oft in mehreren Wochen: ohne „kwNN_JJJJ_“ vergleichen */
export const kennung = p => p.replace(/\/kw\d\d_(20\d\d)_/, '/$1_');
export const zeilen = d => JSON.stringify({...d, l: 0}).replace('"l":0', () => '"l":[\n' + d.l.map(z => JSON.stringify(z)).join(',\n') + '\n]');
