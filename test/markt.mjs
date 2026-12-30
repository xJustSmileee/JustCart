import fs from 'fs'; import vm from 'vm';
const c = vm.createContext({console, URL}); vm.runInContext(fs.readFileSync(new URL('../src/quellen.js', import.meta.url), 'utf8') + ';globalThis.L=LESER', c);
for (const id of process.argv.slice(2)) { const r = await fetch(`https://www.edeka.de/maerkte/${id}/angebote/`), h = await r.text(), l = c.L.edeka(h).filter(Boolean); console.log(id, r.status, (h.match(/<title>(.*?)<\/title>/s) || [])[1], l.length, 'ohne Menge', l.filter(x => !x.m).length); console.log(l.slice(10, 16).map(x => JSON.stringify(x)).join('\n')); }
