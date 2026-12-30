import fs from 'fs'; import vm from 'vm'; import assert from 'assert';
const l = n => fs.readFileSync(new URL('../src/' + n, import.meta.url), 'utf8');
const c = vm.createContext({console, URL}); vm.runInContext(['quellen.js', 'waren.js', 'rechnen.js', 'bon.js'].map(l).join('\n') + ';globalThis.X={bonZerlegen,mengeAus,packungen,preiseSetzen,besterPreis,vergleichen,falten,WAREN,wareZu,treffer,grundpreis,kiloBester}', c); const X = c.X;
const g = r => JSON.stringify(r.l.map(x => [x.n, x.p, x.w]));
let r = X.bonZerlegen(['LIDL', 'Hauptstr. 5', 'EUR', 'H-Milch 3,5% 0,99 x 2 1,98 A', 'Bananen 1,07 A', '0,898 kg x 1,19 EUR/kg', 'Pfand 0,25 B', 'Laugenbrezel 0,49 A', 'zu zahlen 3,79', 'Karte 3,79']); assert.equal(r.k, 'lidl'); assert.equal(g(r), JSON.stringify([['H-Milch 3,5%', 99, 'milch'], ['Bananen', 119, 'banane'], ['Laugenbrezel', 49, '']]));
r = X.bonZerlegen(['NETTO Marken-Discount', '2 x 1,49', 'Dt. Markenbutter 2,98 A', 'Eier Bodenhaltung 1,99 A', 'SUMME 4,97', 'MwSt 0,33']); assert.equal(r.k, 'netto'); assert.equal(g(r), JSON.stringify([['Dt. Markenbutter', 149, 'butter'], ['Eier Bodenhaltung', 199, 'eier']]));
const m = (t, p) => JSON.stringify(X.mengeAus(t, p)); assert.equal(m('je 4 x 75 ml (1 l = 16.63)', 499), '{"m":300,"e":"ml"}'); assert.equal(m('je 150-g-Packg. (1 kg = 5.87)', 88), '{"m":150,"e":"g"}'); assert.equal(m('Packung 1 kg = 8.97', 399), '{"m":445,"e":"g"}'); assert.equal(m('1,25-L-Flasche'), '{"m":1250,"e":"ml"}'); assert.equal(m('je kg'), '{"m":1000,"e":"g"}'); assert.equal(m('10er-Packung'), '{"m":10,"e":"st"}');
X.preiseSetzen({a: {l: [{k: 'sued', n: 'Markenbutter', b: '', p: 199, m: 250, e: 'g'}, {k: 'penny', n: 'Markenbutter', b: '', p: 129, m: 250, e: 'g', a: 1, v: '2026-12-28', t: '2027-01-02'}, {k: 'sued', n: 'Spaghetti', b: '', p: 59, m: 500, e: 'g'}, {k: 'penny', n: 'Spaghetti', b: '', p: 99, m: 500, e: 'g'}]}});
const o = {tag: '2026-12-30', app: false, eigene: []}, v = X.vergleichen([{w: 'butter', q: 2}, {w: 'nudeln', q: 1}], ['sued', 'penny'], o);
assert.deepEqual([v.mix[1].p, v.mix[1].ks[0], v.mix[2].p, v.mix[2].ca], [357, 'penny', 317, 0]);
assert.equal(X.besterPreis({w: 'butter', q: 1}, 'penny', {...o, tag: '2027-01-05'}).ca, 1); // Angebot abgelaufen -> nur noch geschätzt
assert.equal(X.besterPreis({w: 'butter', q: 1}, 'lidl', {...o, eigene: [{k: 'lidl', w: 'butter', n: 'x', p: 111, m: 250, e: 'g', d: '2026-12-01'}]}).p, 111);
r = X.bonZerlegen(['NETTO', 'Spaghetti 500g 9,79 A', 'Butter 250g 1,59 A', 'Bananen 0,79 A', 'SUMME 7,01']); assert.deepEqual([...r.l].map(x => x.f), [true, false, false]);
for (const [t, w] of Object.entries({'Eiweißbrot': 'proteinbrot', 'eiweiss brot': 'proteinbrot', Proteinbrot: 'proteinbrot', 'Hüttenkäse': 'huettenkaese', Weintrauben: 'trauben', Toilettenpapier: 'klopapier', Mandelmilch: 'mandelmilch', 'Milch': 'milch', Bananen: 'banane'})) assert.equal((X.wareZu(t) || {}).id, w, t);
assert.equal(X.wareZu('Kerrygold'), undefined);
X.preiseSetzen({a: {l: [{k: 'sued', n: 'Proteinbrot 500 g', b: 'GOLDÄHREN', p: 179, m: 500, e: 'g'}, {k: 'lidl', n: 'Eiweißreiches Weizenvollkornbrot', b: '', p: 199, m: 500, e: 'g'}, {k: 'sued', n: 'Protein Brötchen', b: '', p: 139, m: 300, e: 'g'}]}});
assert.deepEqual([...X.treffer({w: 'proteinbrot', q: 1})].map(x => x.p), [179, 199]); assert.equal(X.treffer({t: 'Eiweißbrötchen', q: 1})[0].p, 139);
assert.equal(X.besterPreis({w: 'proteinbrot', q: 1}, 'penny', o).p, 189);
assert.equal(m('je 1.200-g-Packung (1 kg = 5.83)', 699), '{"m":1200,"e":"g"}'); assert.equal(m('je 1.170 ml (1 l = 2.56)', 299), '{"m":1170,"e":"ml"}'); assert.equal(m('1.5 l', 99), '{"m":1500,"e":"ml"}'); assert.equal(m('0.75 l', 99), '{"m":750,"e":"ml"}');
assert.deepEqual({...X.grundpreis({m: 400, e: 'g'}, 119)}, {w: 297.5, e: 'kg'}); assert.equal(X.grundpreis({m: 1, e: 'g'}, 799), null); assert.equal(X.grundpreis({m: 0, e: ''}, 99), null);
X.preiseSetzen({a: {l: [{k: 'sued', n: 'Vollkornbrot', b: '', p: 119, m: 400, e: 'g'}, {k: 'penny', n: 'Vollkornbrot', b: '', p: 129, m: 500, e: 'g'}]}});
{ const a = {w: 'vollkornbrot', q: 1}, b = X.kiloBester(a, ['sued', 'penny'], o); assert.deepEqual([b.k, Math.round(b.g.w)], ['penny', 258]); assert.equal(X.besterPreis(a, 'sued', o).p, 119); }
console.log('Alle Tests bestanden');
