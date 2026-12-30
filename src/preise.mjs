// Holt alle Preisquellen für die Webapp: node src/preise.mjs <Ziel> [Adresse der letzten Fassung]
import fs from 'fs'; import vm from 'vm';
const [, , ziel, alt] = process.argv, TAGE = 7;
const c = vm.createContext({console, setTimeout, URL}); vm.runInContext(fs.readFileSync(new URL('quellen.js', import.meta.url), 'utf8') + ';globalThis.X={QUELLEN,quelleLesen}', c);
const holen = async u => { const r = await fetch(u, {headers: {'User-Agent': 'JustCart/1.0 (Android)'}, signal: AbortSignal.timeout(40000)}); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); };
let vorher = {}; if (alt) try { vorher = await (await fetch(alt, {signal: AbortSignal.timeout(20000)})).json(); } catch (e) { console.log('Keine letzte Fassung'); }
const aus = {};
await Promise.all(Object.keys(c.X.QUELLEN).filter(q => q !== 'markt').map(async q => { // Marktkauf gibt es nur je Filiale
  try { const l = await c.X.quelleLesen(q, {}, holen); aus[q] = {z: Date.now(), l}; console.log(q, l.length); }
  catch (e) { const v = vorher[q], gut = v && Date.now() - v.z < TAGE * 864e5; if (gut) aus[q] = v; console.log(`::warning::${q}: ${e.message}${gut ? ', nehme den letzten Stand' : ', keine Preise'}`); }
}));
if (Object.keys(aus).length < 3) throw new Error('Zu wenige Quellen erreichbar');
fs.writeFileSync(ziel, JSON.stringify(aus));
