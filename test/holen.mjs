// Lädt alle Quellen einmal echt und legt sie als test/preise.json ab (für den Test im Browser)
import fs from 'fs'; import vm from 'vm';
const hier = new URL('.', import.meta.url);
const c = vm.createContext({console, setTimeout, URL}); vm.runInContext(fs.readFileSync(new URL('../src/quellen.js', hier), 'utf8') + ';globalThis.Q={QUELLEN,quelleLesen}', c);
const holen = async u => { const r = await fetch(u, {headers: {'User-Agent': 'JustCart/1.0 (Android)'}, signal: AbortSignal.timeout(40000)}); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); };
const aus = {};
await Promise.all(Object.keys(c.Q.QUELLEN).map(async q => { const t = Date.now(); try { const l = await c.Q.quelleLesen(q, {edeka: {id: '071617'}, markt: {id: '071236'}}, holen); aus[q] = {z: Date.now(), l}; console.log(q, l.length, 'ohne Menge', l.filter(x => !x.m).length, 'nur App', l.filter(x => !x.p).length, (Date.now() - t) / 1000 + 's'); console.log('   ', l.slice(3, 6).map(x => JSON.stringify(x)).join('\n    ')); } catch (e) { console.log(q, 'FEHLER', e.message); } }));
fs.writeFileSync(new URL('preise.json', hier), JSON.stringify(aus));
