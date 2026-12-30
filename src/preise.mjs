// Holt alle Preisquellen für die Webapp: node src/preise.mjs <Ziel> [Adresse der letzten Fassung]
import fs from 'fs'; import vm from 'vm';
const [, , ziel, alt] = process.argv, TAGE = 7;
const c = vm.createContext({console, setTimeout, URL}); vm.runInContext(fs.readFileSync(new URL('quellen.js', import.meta.url), 'utf8') + ';globalThis.X={QUELLEN,quelleLesen}', c);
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
fs.writeFileSync(ziel, JSON.stringify(aus));
