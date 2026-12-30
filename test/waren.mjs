// Zeigt je Ware die günstigsten Treffer pro Laden, um falsche Zuordnungen zu finden
import fs from 'fs'; import vm from 'vm';
const l = n => fs.readFileSync(new URL('../src/' + n, import.meta.url), 'utf8');
const c = vm.createContext({console, URL}); vm.runInContext(['quellen.js', 'waren.js', 'rechnen.js'].map(l).join('\n') + ';globalThis.X={WAREN,preiseSetzen,treffer,preiseIn,packungen,vergleichen,LAEDEN,schaetzung,tagIso}', c);
const X = c.X; X.preiseSetzen(JSON.parse(fs.readFileSync(new URL('preise.json', import.meta.url), 'utf8')));
const o = {tag: '2026-12-30', app: false}, nur = process.argv.slice(2);
for (const w of Object.values(X.WAREN)) { if (nur.length && !nur.includes(w.id)) continue; const a = {w: w.id, q: 1}, z = [];
  for (const k of Object.keys(X.LAEDEN)) { const p = X.preiseIn(a, k, o); if (p.length) z.push(`${k}(${p.length}) ` + p.slice(0, k === 'nord' || nur.length ? 3 : 1).map(y => `${y.p} ${y.st}×[${y.x.b} ${y.x.n} ${y.x.m}${y.x.e}]`).join(' ; ')); }
  console.log(`${w.id} (${w.m}${w.e} ${w.r}) ~${X.schaetzung(a)}\n   ` + z.join('\n   ')); }
