// Holt alle Preisquellen für die Webapp: node src/preise.mjs <Ziel> [Adresse der letzten Fassung]
import fs from 'fs'; import vm from 'vm'; import {bonsHolen, text} from './bons.mjs'; import {sammeln, zeilen, FORM} from './sammeln.mjs';
const [, , ziel, alt] = process.argv, TAGE = 7;
const c = vm.createContext({console, setTimeout, URL}); vm.runInContext(fs.readFileSync(new URL('quellen.js', import.meta.url), 'utf8') + ';globalThis.X={QUELLEN,quelleLesen,prospektLesen,bonsLesen,reweLesen,onlineLesen,geteiltLesen,GETEILT}', c);
const holen = async u => { const r = await fetch(u, {headers: {'User-Agent': 'JustCart/1.0 (Android)'}, signal: AbortSignal.timeout(40000)}); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); };
let vorher = {}; if (alt) try { vorher = await (await fetch(alt, {signal: AbortSignal.timeout(20000)})).json(); } catch (e) { console.log('Keine letzte Fassung'); }
const version = fs.readFileSync(new URL('index.html', import.meta.url), 'utf8').match(/app-version" content="([^"]+)/)[1], aus = {};
await Promise.all(Object.keys(c.X.QUELLEN).filter(q => q !== 'markt').map(async q => { // Marktkauf gibt es nur je Filiale
  // Große, träge Quellen nicht bei jedem Lauf neu laden
  const da = vorher[q]; if (da && da.v === version && c.X.QUELLEN[q].std >= 72 && Date.now() - da.z < c.X.QUELLEN[q].std * 18e5) { aus[q] = da; return console.log(q, da.l.length, '(noch frisch)'); }
  try { const l = await c.X.quelleLesen(q, {}, holen); aus[q] = {z: Date.now(), v: version, l}; console.log(q, l.length); }
  catch (e) { const v = vorher[q], gut = v && Date.now() - v.z < TAGE * 864e5; if (gut) aus[q] = v; console.log(`::warning::${q}: ${e.message}${gut ? ', nehme den letzten Stand' : ', keine Preise'}`); }
}));
if (Object.keys(aus).length < 3) throw new Error('Zu wenige Quellen erreichbar');
// Prospekte: auf dem letzten veröffentlichten Stand weiterbauen, sonst auf dem aus dem Projekt
try {
  let b = JSON.parse(fs.readFileSync(new URL('../daten/prospekte.json', import.meta.url))); if (alt) try { const v = await (await fetch(alt.replace('preise.json', 'prospekte.json'), {signal: AbortSignal.timeout(20000)})).json(); if (v.f === FORM && v.z > b.z) b = v; } catch (e) { console.log('Keine früheren Prospekte online'); }
  const web = ['penny', 'nord', 'kauf', 'edeka'].flatMap(q => aus[q] && aus[q].z > Date.now() - 36e5 ? aus[q].l : []);
  try { b = await sammeln(b, web); } catch (e) { console.log('::warning::Prospekte: ' + e.message); }
  fs.writeFileSync(ziel.replace('preise.json', 'prospekte.json'), zeilen(b)); aus.prospekt = {z: b.z, l: c.X.prospektLesen(b)}; console.log('prospekt', aus.prospekt.l.length);
} catch (e) { console.log('::warning::Prospekte fehlen: ' + e.message); }
// Öffentliche Kassenbons: nur die neuen seit dem letzten Lauf
try {
  let b = JSON.parse(fs.readFileSync(new URL('../daten/bons.json', import.meta.url))); if (alt) try { const v = await (await fetch(alt.replace('preise.json', 'bons.json'), {signal: AbortSignal.timeout(20000)})).json(); if (v.z > b.z) b = v; } catch (e) { console.log('Keine früheren Kassenbons online'); }
  try { b = await bonsHolen(b); } catch (e) { console.log('::warning::Kassenbons: ' + e.message); }
  fs.writeFileSync(ziel.replace('preise.json', 'bons.json'), text(b)); aus.bons = {z: b.z, l: c.X.bonsLesen(b)}; console.log('bons', aus.bons.l.length);
} catch (e) { console.log('::warning::Kassenbons fehlen: ' + e.message); }
try { const d = JSON.parse(fs.readFileSync(new URL('../daten/rewe.json', import.meta.url))); aus.rewe = {z: d.z, l: c.X.reweLesen(d)}; console.log('rewe', aus.rewe.l.length); } catch (e) { console.log('::warning::Rewe-Angebote fehlen: ' + e.message); }
try { const d = JSON.parse(fs.readFileSync(new URL('../daten/online.json', import.meta.url))); aus.online = {z: Date.parse(d.d), l: c.X.onlineLesen(d)}; console.log('online', aus.online.l.length); } catch (e) { console.log('::warning::Online-Shop-Preise fehlen: ' + e.message); }
// In der App geteilte Kassenbons: Reserve, falls der Speicher gerade nicht antwortet. Der regelmäßige Abruf hält ihn auch wach.
try { const r = await fetch(c.X.GETEILT.u + 'bons_lesen', {method: 'POST', headers: {apikey: c.X.GETEILT.k, 'Content-Type': 'application/json'}, body: '{}', signal: AbortSignal.timeout(20000)}); if (!r.ok) throw new Error('HTTP ' + r.status); aus.geteilt = {z: Date.now(), l: c.X.geteiltLesen(await r.json())}; console.log('geteilt', aus.geteilt.l.length); } catch (e) { if (vorher.geteilt) aus.geteilt = vorher.geteilt; console.log('::warning::Geteilte Bons: ' + e.message); }
fs.writeFileSync(ziel, JSON.stringify(aus)); process.exit(0); // offene PDF-Verbindungen nicht abwarten
