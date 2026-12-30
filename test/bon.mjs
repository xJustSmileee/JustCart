import fs from 'fs'; import vm from 'vm'; import assert from 'assert'; import {zeile, einrechnen, bonsHolen, laden} from '../src/bons.mjs';
const l = n => fs.readFileSync(new URL('../src/' + n, import.meta.url), 'utf8');
const c = vm.createContext({console, URL}); vm.runInContext('"use strict";' + ['quellen.js', 'waren.js', 'rechnen.js', 'bon.js', 'kuerzel.js'].map(l).join('\n') + ';globalThis.X={KUERZEL,ladenRaten,wareSuchen,wareVorschlaege,wareVergleich,bonsLesen,bonTag,geteiltLesen,reweLesen,onlineLesen,preiseIn,festPreis,katalogSuche,preisArt,ohneApp,LESER,bonZerlegen,wareRaten,bonMenge,mengeAus,packungen,preiseSetzen,besterPreis,vergleichen,falten,WAREN,wareZu,treffer,grundpreis,kiloBester}', c); const X = c.X;
const g = r => JSON.stringify(r.l.map(x => [x.n, x.p, x.w]));
let r = X.bonZerlegen(['LIDL', 'Hauptstr. 5', 'EUR', 'H-Milch 3,5% 0,99 x 2 1,98 A', 'Bananen 1,07 A', '0,898 kg x 1,19 EUR/kg', 'Pfand 0,25 B', 'Laugenbrezel 0,49 A', 'zu zahlen 3,79', 'Karte 3,79']); assert.equal(r.k, 'lidl'); assert.equal(g(r), JSON.stringify([['H-Milch 3,5%', 99, 'milch'], ['Bananen', 119, 'banane'], ['Laugenbrezel', 49, 'laugenbrezel']]));
r = X.bonZerlegen(['NETTO Marken-Discount', '2 x 1,49', 'Dt. Markenbutter 2,98 A', 'Eier Bodenhaltung 1,99 A', 'SUMME 4,97', 'MwSt 0,33']); assert.equal(r.k, 'netto'); assert.equal(g(r), JSON.stringify([['Dt. Markenbutter', 149, 'butter'], ['Eier Bodenhaltung', 199, 'eier']]));
const m = (t, p) => JSON.stringify(X.mengeAus(t, p)); assert.equal(m('je 4 x 75 ml (1 l = 16.63)', 499), '{"m":300,"e":"ml"}'); assert.equal(m('je 150-g-Packg. (1 kg = 5.87)', 88), '{"m":150,"e":"g"}'); assert.equal(m('Packung 1 kg = 8.97', 399), '{"m":445,"e":"g"}'); assert.equal(m('1,25-L-Flasche'), '{"m":1250,"e":"ml"}'); assert.equal(m('je kg'), '{"m":1000,"e":"g"}'); assert.equal(m('10er-Packung'), '{"m":10,"e":"st"}');
X.preiseSetzen({a: {l: [{k: 'nord', n: 'Markenbutter', b: '', p: 199, m: 250, e: 'g'}, {k: 'penny', n: 'Markenbutter', b: '', p: 129, m: 250, e: 'g', a: 1, v: '2026-12-28', t: '2027-01-02'}, {k: 'nord', n: 'Spaghetti', b: '', p: 59, m: 500, e: 'g'}, {k: 'penny', n: 'Spaghetti', b: '', p: 99, m: 500, e: 'g'}]}});
const o = {tag: '2026-12-30', app: false, eigene: []}, v = X.vergleichen([{w: 'butter', q: 2}, {w: 'nudeln', q: 1}], ['nord', 'penny'], o);
assert.deepEqual([v.mix[1].p, v.mix[1].ks[0], v.mix[2].p, v.mix[2].da], [357, 'penny', 317, 2]);
assert.equal(X.besterPreis({w: 'butter', q: 1}, 'penny', {...o, tag: '2027-01-05'}), null); // Angebot abgelaufen -> kein Preis, nichts geschätzt
{ const v = X.vergleichen([{w: 'butter', q: 2}, {w: 'nudeln', q: 1}, {w: 'milch', q: 1}], ['penny', 'nord', 'lidl'], {...o, tag: '2027-01-05'}); // Penny kennt nur noch 1 Preis (99) und darf trotz kleinerer Summe nicht vorne stehen
  assert.deepEqual([v.mix[1].ks[0], v.mix[1].da, v.mix[1].p, v.laeden[1].ks[0], v.laeden[1].da, v.laeden[2].da, v.ohne[0].w], ['nord', 2, 457, 'penny', 1, 0, 'milch']); assert.equal(v.laeden[1].fehlt[0].w, 'butter'); }
assert.deepEqual([X.preisArt({a: 1}), X.preisArt({q: 1, d: '2026-12-01'}), X.preisArt({}), X.preisArt({eigen: 1})], ['angebot', 'fest', 'fest', 'eigen']);
assert.equal(X.besterPreis({w: 'butter', q: 1}, 'lidl', {...o, eigene: [{k: 'lidl', w: 'butter', n: 'x', p: 111, m: 250, e: 'g', d: '2026-12-01'}]}).p, 111);
r = X.bonZerlegen(['NETTO', 'Spaghetti 500g 9,79 A', 'Butter 250g 1,59 A', 'Bananen 0,79 A', 'SUMME 7,01']); assert.deepEqual([...r.l].map(x => x.f), [true, false, false]);
for (const [t, w] of Object.entries({'Eiweißbrot': 'proteinbrot', 'eiweiss brot': 'proteinbrot', Proteinbrot: 'proteinbrot', 'Hüttenkäse': 'huettenkaese', Weintrauben: 'trauben', Toilettenpapier: 'klopapier', Mandelmilch: 'mandelmilch', 'Milch': 'milch', Bananen: 'banane'})) assert.equal((X.wareZu(t) || {}).id, w, t);
assert.equal(X.wareZu('Kerrygold'), undefined);
X.preiseSetzen({a: {l: [{k: 'nord', n: 'Proteinbrot 500 g', b: 'GOLDÄHREN', p: 179, m: 500, e: 'g'}, {k: 'lidl', n: 'Eiweißreiches Weizenvollkornbrot', b: '', p: 199, m: 500, e: 'g'}, {k: 'nord', n: 'Protein Brötchen', b: '', p: 139, m: 300, e: 'g'}]}});
assert.deepEqual([...X.treffer({w: 'proteinbrot', q: 1})].map(x => x.p), [179, 199]); assert.equal(X.treffer({t: 'Eiweißbrötchen', q: 1})[0].p, 139);
assert.equal(X.besterPreis({w: 'proteinbrot', q: 1}, 'penny', o), null);
assert.equal(m('je 1.200-g-Packung (1 kg = 5.83)', 699), '{"m":1200,"e":"g"}'); assert.equal(m('je 1.170 ml (1 l = 2.56)', 299), '{"m":1170,"e":"ml"}'); assert.equal(m('1.5 l', 99), '{"m":1500,"e":"ml"}'); assert.equal(m('0.75 l', 99), '{"m":750,"e":"ml"}');
assert.deepEqual({...X.grundpreis({m: 400, e: 'g'}, 119)}, {w: 297.5, e: 'kg'}); assert.equal(X.grundpreis({m: 1, e: 'g'}, 799), null); assert.equal(X.grundpreis({m: 0, e: ''}, 99), null);
X.preiseSetzen({a: {l: [{k: 'nord', n: 'Vollkornbrot', b: '', p: 119, m: 400, e: 'g'}, {k: 'penny', n: 'Vollkornbrot', b: '', p: 129, m: 500, e: 'g'}]}});
{ const a = {w: 'vollkornbrot', q: 1}, b = X.kiloBester(a, ['nord', 'penny'], o); assert.deepEqual([b.k, Math.round(b.g.w)], ['penny', 258]); assert.equal(X.besterPreis(a, 'nord', o).p, 119); }
// „Netto“ in der Steuertabelle macht aus Lidl keinen Netto
r = X.bonZerlegen(['L1DL', 'Musterweg 1', 'Milch 1,5% 0,99 A', 'zu zahlen 0,99', 'MWST% MWST + Netto = Brutto', 'A 7% 0,06 0,93 0,99']); assert.deepEqual([r.k, r.summe, r.stimmt], ['lidl', 99, true]);
assert.equal(X.bonZerlegen(['Netto Marken-Discount', 'Brot 1,29 A']).k, 'netto'); assert.equal(X.bonZerlegen(['ALDI SÜD', 'Brot 1,29 A']).k, ''); assert.equal(X.bonZerlegen(['ALDI', 'Brot 1,29 A']).k, 'nord'); assert.equal(X.bonZerlegen(['PENNY', 'Brot 1,29 A']).k, 'penny');
// Eine verlesene Ziffer wird über die Summe berichtigt, Pfand und Rabatt zählen mit
r = X.bonZerlegen(['NETTO', 'Spaghetti 500g 9,79 A', 'Butter 250g 1,59 A', 'Rabatt -0,30', 'Pfand 0,25 B', 'SUMME 2,33', 'Karte 2,33']); assert.deepEqual([...r.l].map(x => [x.p, x.f, x.s || 0]).flat(), [79, false, 1, 159, false, 0]); assert.equal(r.stimmt, true);
// Fehlt eine ganze Zeile, wird nichts „berichtigt“
r = X.bonZerlegen(['PENNY', 'Toast 0,99 A', 'Butter 1,59 A', 'SUMME 3,87', 'Karte 3,87']); assert.deepEqual([r.stimmt, r.l[0].p, r.l[1].p], [false, 99, 159]);
// Komma nicht erkannt, Buchstabe statt Ziffer, Name und Preis auf zwei Zeilen
r = X.bonZerlegen(['PENNY', 'Toastbrot 99 A', 'Butter 1 59 A', 'Salami 2OOg l,99 A', 'Eier 1,O9 A', 'Mozzarella light', '0,79 A', 'SUMME 3,47']); assert.equal(g(r), JSON.stringify([['Butter', 159, 'butter'], ['Eier', 109, 'eier'], ['Mozzarella light', 79, 'mozzarella']])); assert.equal(r.stimmt, true);
// Steuerbuchstabe klebt am Preis, Packungsgröße sieht wie eine Menge aus, Menge ohne passende Zeile
r = X.bonZerlegen(['EDEKA', 'Quark 500G 1,198', 'Mineralwasser 6x1,51 1,74 B', '3 x 0,49', 'Butter 1,59 B', 'SUMME 4,52']); assert.deepEqual([...r.l].map(x => x.p), [119, 174, 159]); assert.equal(r.stimmt, true);
// Gewicht vor und nach dem Artikel, Preis je Kilo zuerst
r = X.bonZerlegen(['EDEKA', 'Tomaten lose', '0,500 kg x 2,98 €/kg 1,49 B', 'Bananen 1,07 B', '1,19 €/kg x 0,898 kg', '3 x 0,49', 'Joghurt Natur 1,47 B', 'SUMME 4,03']); assert.equal(g(r), JSON.stringify([['Tomaten lose', 298, 'tomate'], ['Bananen', 119, 'banane'], ['Joghurt Natur', 49, 'joghurt']])); assert.equal(r.stimmt, true);
for (const [t, w] of Object.entries({'HAHNCHENBRUSTFILET': 'haehnchen', 'Gem.Hackfl. 500g': 'hack', 'MAGERQUARK 500G': 'quark', 'Toil.Papier 10x150': 'klopapier', 'Min.Wasser class.': 'wasser', 'KASEAUFSCHNITT': 'kaese', 'Jogh.Natur 3,5%': 'joghurt', 'RAPSOL 1L': 'oel', 'Dt.Markenbutter': 'butter', 'M1LCH': 'milch', 'Cherrytomaten 250g': 'cherrytomate', 'GEFL.WIENER': 'wuerstchen', 'Kart.Chips Paprika': 'chips', 'Eier Bodenh. 10er': 'eier', 'O-Saft 1L': 'osaft', 'Gouda jung Sch.': 'gouda', 'SPEISEZWIEBELN': 'zwiebel', 'Schoko-Muesli': 'muesli', 'BROTCHEN Aufback': 'broetchen', 'Champignons braun': 'champignon'})) { const x = X.wareRaten(t); assert.ok(x === w || (w === 'oel' && x === 'rapsoel') || (w === 'kaese' && x) || (w === 'broetchen' && x), t + ' -> ' + x); }
assert.equal(m('x'), '{"m":0,"e":""}'); assert.equal(X.bonMenge({n: 'Spaghetti 500g', w: 'nudeln'}).m, 500); assert.equal(X.bonMenge({n: 'Spaghetti 5g', w: 'nudeln'}).m, 0);
// Ganzes Sortiment von ALDI Nord
{ const nx = {props: {pageProps: {page: {'@path': '/germany/sortiment/obst-gemuese/frisch'}, algoliaState: {initialResults: {i: {results: [{hits: [{name: 'Zitronen', brandName: '', salesUnit: '500-g-Netz', currentPrice: {priceValue: 1.29, basePrice: [{basePriceValue: 2.58, basePriceScale: 'kg'}]}}]}]}}}}}}, l = X.LESER.norddauer('<script id="__NEXT_DATA__" type="application/json">' + JSON.stringify(nx) + '</script>'); assert.deepEqual([l[0].k, l[0].n, l[0].p, l[0].m, l[0].g, l[0].a || 0], ['nord', 'Zitronen', 129, 500, 'og', 0]); }
// Webseite zeigt nur den App-Preis: der Preis ohne App kommt aus dem Prospekt, aber nur bei passender Größe, Marke, Woche und Preisspanne
{ const w = (n, m, x) => ({k: 'penny', b: 'GRANINI', n, m, e: 'ml', p: 0, x, a: 1, v: '2026-12-28', t: '2027-01-02'}), y = (n, m, p, v = '2026-12-28', t = '2027-01-02') => ({k: 'penny', b: 'GRANINI', n, m, e: 'ml', p, y: 1, v, t});
  const web = [w('Selection/Mix it', 750, 149), w('Trinkgenuss', 1000, 149)];
  const r = l => { const m = X.ohneApp(web, l); return web.map(a => m.get(a) || 0); };
  assert.deepEqual([...r([y('Selection/Mix it', 750, 169)])], [169, 169]);
  assert.deepEqual([...r([y('Selection/Mix it', 750, 499)])], [0, 0]);
  assert.deepEqual([...r([y('Selection/Mix it', 750, 169, '2027-01-04', '2027-01-09')])], [0, 0]);
  assert.deepEqual([...r([y('Selection/Mix it', 2000, 169)])], [0, 0]); }
// Stückzahl „1“ oder Blattzahl, Sirup in ml, einzelne Flasche: nicht als unplausibel aussortieren
X.preiseSetzen({a: {l: [{k: 'nord', n: 'Tampons', b: '', p: 275, m: 1, e: 'st'}, {k: 'nord', n: 'Küchenrollen', b: 'KOKETT', p: 265, m: 64, e: 'st'}, {k: 'nord', n: 'Ahornsirup', b: '', p: 375, m: 250, e: 'ml'}, {k: 'nord', n: 'Naturradler', b: '', p: 49, m: 500, e: 'ml'}]}});
assert.deepEqual(['tampons', 'kuechenrolle', 'ahornsirup', 'radler'].map(w => (X.besterPreis({w, q: 1}, 'nord', o) || {}).p), [275, 265, 375, 294]); assert.equal(X.besterPreis({w: 'kuechenrolle', q: 2}, 'nord', o).p, 530);
// Feste Zuordnungen und neue Artikel: anderer Name, andere Warengruppe beim Laden, und was nicht passen darf
{ const ja = (id, n, g) => X.treffer({w: id, q: 1}).some(x => x.n === n), p = (n, b, m, e, c, g) => ({k: 'nord', n, b, p: c, m, e, g});
  X.preiseSetzen({a: {l: [p('Weinsauerkraut', 'ALL SEASONS', 520, 'g', 89, 'vo'), p('Kaffeefilter', 'BARISSIMO', 120, 'st', 95, 'ge'), p('Zaziki', 'WONNEMEYER', 500, 'g', 149, 'vo'), p('Kinder Pingui', 'FERRERO', 240, 'g', 329, 'sn'), p('Pflaster', 'VITALIS', 1, 'st', 50, 'dr'), p('Backpulver', '', 5000, 'g', 55), p('Chicken Wings', 'JACK’S FARM', 750, 'g', 449), p('Meeresfrüchte', 'Schokoliebe', 250, 'g', 299), p('Kräuterbutter', '', 125, 'g', 129), p('Sushi Reis', 'VITASIA', 500, 'g', 129), p('Tauschzylinder', 'SODASTAR', 425, 'g', 555, 'ge'), p('Zylinder', 'SODASTAR', 425, 'g', 1955, 'ge')]}});
  for (const [id, n] of [['sauerkraut', 'Weinsauerkraut'], ['kaffeefilter', 'Kaffeefilter'], ['tzatziki', 'Zaziki'], ['kinderriegel', 'Kinder Pingui'], ['pflaster', 'Pflaster'], ['backpulver', 'Backpulver'], ['chickenwings', 'Chicken Wings'], ['co2zylinder', 'Tauschzylinder']]) assert.ok(ja(id, n), id);
  for (const [id, n] of [['haehnchenschenkel', 'Chicken Wings'], ['meeresfruechte', 'Meeresfrüchte'], ['tkkraeuter', 'Kräuterbutter'], ['butter', 'Kräuterbutter'], ['sushi', 'Sushi Reis'], ['co2zylinder', 'Zylinder']]) assert.ok(!ja(id, n), 'nicht ' + id);
  assert.equal(X.besterPreis({w: 'backpulver', q: 1}, 'nord', o).x.m, 0); }
assert.equal(X.wareRaten('ROMEO Soft-Snacks'), 'tiersnack');
// Edeka/Marktkauf: „ca. 3 kg Packung, 1 kg“ ist ein Kilopreis, „1 kg Packung“ eine Packung
{ const a = (n, t, c) => '<article data-tracking-event="' + JSON.stringify(['show_promotion', {promotion_item_name: n, promotion_item_price: c}]).replace(/"/g, '&quot;') + '"><p class="line-clamp-2">' + t + '</p></article>', l = X.LESER.edeka(a('Hähnchenschenkel', 'ca. 3 kg XXL SB-Packung, 1 kg', 3.79) + a('Kaffee', 'ganze Bohnen, verschiedene Sorten, 500 g Packung', 6.49) + a('Knacker', 'zart geräuchert, 100 g', 1.29));
  assert.deepEqual([...l].map(x => x.m), [1000, 500, 100]); }
// Katalogsuche: Spaghetti, andere Namen, Naheliegendes, Tippfehler, halbe Wörter
for (const [s, id] of [['Spaghetti', 'spaghetti'], ['Spagetti', 'spaghetti'], ['Sphagetti', 'spaghetti'], ['spag', 'spaghetti'], ['Penne', 'nudeln'], ['Klopapier', 'klopapier'], ['Karotten', 'moehre'], ['Porree', 'lauch'], ['Nutella', 'nusscreme'], ['Brokoli', 'brokkoli'], ['Hafermilch', 'hafermilch']]) assert.ok(X.katalogSuche(s).some(w => w.id === id), s);
assert.equal(X.katalogSuche('Xylophonquark').length, 0); assert.equal(X.katalogSuche('').length, Object.keys(X.WAREN).length);
X.preiseSetzen({a: {l: [{k: 'nord', n: 'Spaghetti', b: 'CUCINA', p: 59, m: 500, e: 'g'}, {k: 'nord', n: 'Spaghetti', b: 'HARIBO', p: 169, m: 200, e: 'g'}, {k: 'nord', n: 'Spaghetti mit Tomatensauce', b: '', p: 169, m: 397, e: 'g'}]}}); assert.deepEqual([...X.treffer({w: 'spaghetti', q: 1})].map(x => x.b), ['CUCINA']);
// Öffentliche Kassenbons: nur sichere Zeilen, der neueste Bon gilt, und neben anderen Preisen zählen nur Eigenmarken
{ const z = (n, price, mehr = {}) => zeile(mehr.k || 'edeka', '2026-12-22', {type: 'PRODUCT', product_name: n, price, price_per: 'UNIT', discount_type: 'NO_DISCOUNT', ...mehr});
  assert.deepEqual(z('G&G Tomatenketchup', 1.29), ['edeka', 'Tomatenketchup', 'Gut & Günstig', 0, '', 129, '2026-12-22', 'ketchup']);
  for (const x of [z('Pfand', .25), z('Ketchup', 1.29, {uncertain: true}), z('Ketchup', 1.29, {discount_type: 'SALE'}), z('Ketchup', 1.29, {price_is_discounted: true}), z('KLC Butt.käse 400g', 2.45, {k: 'kauf'}), z('Valensina Apfel', 1.29), z('Vita Limo Paradiso', .69), z('Mutti Pass.Tomaten', 2), z('KABANOSSI', 4.4), z('Ketchup', 99)]) assert.equal(x, null);
  assert.deepEqual(z('Bananen', 1.11, {price_per: 'KILOGRAM'}).slice(3, 6), [1000, 'g', 111]);
  const e = einrechnen([['edeka', 'Ketchup', '', 0, '', 119, '2026-06-01', 'ketchup'], ['edeka', 'Alt', '', 0, '', 9, '2025-01-01', 'milch']], [['edeka', 'Ketchup', '', 0, '', 129, '2026-12-22', 'ketchup']], '2026-12-30'); assert.deepEqual(e.map(x => x[5]), [129]);
  const hela = {k: 'edeka', n: 'Gewürz Ketchup', b: 'Hela', p: 229, m: 300, e: 'ml', d: '2026-08-03'}, best = l => { X.preiseSetzen({a: {l: [hela]}, b: {l: X.bonsLesen({l})}}); return X.besterPreis({w: 'ketchup', q: 1}, 'edeka', o); };
  assert.equal(best([['edeka', 'Tomatenketchup', 'Gut & Günstig', 0, '', 129, '2026-12-22', 'ketchup']]).p, 129); assert.equal(best([['edeka', 'Irgendein Ketchup', '', 0, '', 129, '2026-12-22', 'ketchup']]).p, 458);
  X.preiseSetzen({b: {l: X.bonsLesen({l: [['edeka', 'Heinz Ketchup', '', 0, '', 299, '2026-12-22', 'ketchup']]})}}); const q = X.besterPreis({w: 'ketchup', q: 1}, 'edeka', o); assert.deepEqual([q.p, X.preisArt(q.x)], [299, 'bon']); assert.equal(X.festPreis({w: 'ketchup', q: 1}, 'edeka', o), null); }
// Bons holen: neue zuerst, bei Ablehnung bleibt der Rest stehen
{ let n = 0; const ort = {osm_brand: 'Edeka'}, hol = async u => { if (u.startsWith('proofs')) return {items: [{id: 12, date: '2026-12-29', location: ort}, {id: 9, date: '2026-12-01', location: ort}]}; if (++n > 2) throw new Error('HTTP 429'); return {items: [{price_id: null, predicted_data: {type: 'PRODUCT', product_name: 'G&G Ketchup', price: 1.29, price_per: 'UNIT'}}, {price_id: 5, predicted_data: {type: 'PRODUCT', product_name: 'Honig', price: 2.69}}]}; };
  const r = await bonsHolen({id: 10, offen: [[7, 'edeka', '2026-11-01'], [6, 'edeka', '2026-10-01']], l: []}, {pause: 0, hol}); assert.deepEqual([r.id, r.l.length, r.l[0][6], r.offen.map(x => x[0])], [12, 1, new Date() < new Date('2026-12-29') ? '2026-11-01' : '2026-12-29', [6]]); }
// Rewe: Bon, öffentliche Bons und gemeldete Preise
{ const r = X.bonZerlegen(['REWE Markt GmbH', 'EUR', 'JA! KETCHUP 1,29 B', 'SUMME EUR 1,29', 'Steuer % Netto Steuer Brutto']); assert.equal(r.k, 'rewe'); assert.equal(r.l[0].w, 'ketchup');
  assert.equal(laden({osm_brand: 'REWE'}), 'rewe'); assert.deepEqual(zeile('rewe', '2026-12-22', {type: 'PRODUCT', product_name: 'JA! KETCHUP', price: 1.29, price_per: 'UNIT'}).slice(0, 3), ['rewe', 'KETCHUP', 'ja!']); assert.equal(X.bonZerlegen(['PENNY', 'Milch 0,95 A', 'Summe 0,95']).k, 'penny');
  const p = X.LESER.offen(JSON.stringify({items: [{date: new Date().toISOString().slice(0, 10), price: 1.29, location: {osm_brand: 'Rewe'}, product: {product_name: 'Ketchup', brands: 'ja!', code: '1', product_quantity: 500, product_quantity_unit: 'ml'}}]})); assert.deepEqual([p[0].k, p[0].p, p[0].m], ['rewe', 129, 500]); }
// Falsche Treffer, die mit den Rewe-Preisen aufgefallen sind
{ const p = X.LESER.offen(JSON.stringify({items: [{date: new Date().toISOString().slice(0, 10), price: 2.49, location: {osm_brand: 'Rewe'}, product: {product_name: "ALDI Farmer's Snack Mango-Mix", code: '2'}}]})); assert.equal(p.filter(Boolean).length, 0); }
// Rewe-Angebote: Preis ohne Bonus-Guthaben, alter Preis, Menge und Ablauf
{ const {zeile: rz} = await import('../src/rewe.mjs');
  assert.deepEqual(rz('Delverde Pasta|je 500-g-Pckg. , (1 kg = 1,50 €)|0,75 € statt 1,89 € +0,10 € REWE Bonus Guthaben'), ['Delverde Pasta', 500, 'g', 75, 189]);
  assert.deepEqual(rz('Beck’s Pils|je 20 x 0,5-l-Fl.-Kasten , (1 l = 1,00 €) , zzgl. 3,10 € Pfand|9,99 € statt 19,99 €'), ['Beck’s Pils', 10000, 'ml', 999, 1999]);
  const th = rz('Frisches Hähnchenbrustfilet natur oder mariniert|je 100 g|Aktionspreis 0,99 €'); assert.deepEqual(th, ['Frisches Hähnchenbrustfilet', 100, 'g', 99, 0, 1]); X.preiseSetzen({rewe: {l: X.reweLesen({v: '2026-12-28', t: '2027-01-03', l: [th]}, '2026-12-30')}}); assert.deepEqual(X.preiseIn({w: 'haehnchen', q: 1}, 'rewe', {tag: '2026-12-30', app: false, eigene: []}).map(r => [r.st, r.p]), [[6, 594]]); // Theke: 600 g sind 6 mal 100 g
  assert.equal(rz('Milka Schokolade|je 90-g-Tafel|+1,10 € REWE Bonus Guthaben'), null); // nur Bonus, kein Preis
  const d = {v: '2026-12-28', t: '2027-01-03', l: [['Delverde Pasta', 500, 'g', 75, 189]]}; assert.equal(X.reweLesen(d, '2027-01-03')[0].a, 1); assert.equal(X.reweLesen(d, '2027-01-04')[0].z, 1); }
// Online-Shop: füllt nur Lücken und trägt ein eigenes Schild
{ const u = X.onlineLesen({d: '2026-12-30', l: [['edeka', 'Weizenmehl Type 405', 'Gut & Günstig', 1000, 'g', 69]]}), o = {tag: '2026-12-30', app: false, eigene: []}; assert.equal(X.preisArt(u[0]), 'online');
  X.preiseSetzen({online: {l: u}}); assert.equal(X.preiseIn({w: 'mehl', q: 1}, 'edeka', o)[0].p, 69);
  X.preiseSetzen({online: {l: u}, b: {l: [{k: 'edeka', n: 'Weizenmehl Type 405', b: '', m: 1000, e: 'g', p: 99}]}}); assert.deepEqual(X.preiseIn({w: 'mehl', q: 1}, 'edeka', o).map(r => r.p), [99]); }
{ const {zeile: oz, einrechnen: oe} = await import('../src/online.mjs'), z = oz('rewe', 'REWE Beste Wahl Lasagneplatten 500g|500g (1 kg = 3,78 €)|1,89|', '2026-12-30'); assert.deepEqual(z, ['rewe', 'Lasagneplatten', 'REWE Beste Wahl', 500, 'g', 189, '2026-12-30']);
  assert.equal(oz('rewe', 'Sekt 0,75l|0,75l|5,19|A', '2026-12-30'), null); assert.deepEqual(oe([z], [[...z.slice(0, 5), 199, '2027-01-05']]).map(x => x[5]), [199]); }
// Mengenrabatt („Ab 4 Stück 10% sparen“) gilt nur beim Bestellen: darf nirgends in den Shop-Preisen stehen
{ const o = {tag: '2026-12-30', app: false, eigene: []}, u = X.onlineLesen({d: '2026-12-30', l: [['rewe', 'Frische Vollmilch 3,5%', 'ja!', 1000, 'ml', 95, '', 'mi'], ['rewe', 'Milde Seife Avocado', 'CD', 100, 'g', 99, '', 'dr'], ['rewe', 'Tortelloni Käse', 'ja!', 250, 'g', 99, '', 'tortellini']]});
  X.preiseSetzen({online: {l: u}, bons: {l: [{k: 'rewe', n: 'BIO H-MILCH', b: '', m: 0, e: '', p: 115, w: 'milch', r: 1}]}, rewe: {l: [{k: 'rewe', n: 'Frische Milch', b: 'Weihenstephan', m: 1000, e: 'ml', p: 111, a: 1}]}});
  assert.deepEqual(X.preiseIn({w: 'milch', q: 1}, 'rewe', o).map(r => r.p), [95, 111]); assert.equal(X.preiseIn({w: 'avocado', q: 1}, 'rewe', o).length, 0); assert.equal(X.preiseIn({w: 'tortellini', q: 1}, 'rewe', o)[0].x.p, 99); }
for (const [w, n, b, m, e, p, ja] of [['hack', 'Hackfleisch gemischt zum Braten', 'ja!', 500, 'g', 449, 1], ['schinken', 'Delikatess Bierschinken', 'ja!', 150, 'g', 119, 0], ['cherrytomate', 'Cherry Rispentomate', '', 350, 'g', 399, 1], ['olivenoel', 'Raps & Olivenöl', 'Bertolli', 750, 'ml', 499, 0]]) { X.preiseSetzen({a: {l: [{k: 'rewe', n, b, m, e, p}]}}); assert.equal(X.treffer({w, q: 1}).length, ja, n); }
assert.ok(!/\bsparen|ab \d+ stück/i.test(l('../daten/online.json')));
new vm.Script('"use strict";' + ['quellen.js', 'waren.js', 'rechnen.js', 'bon.js', 'app.js'].map(l).join('\n')); // die ganze Seite muss sich lesen lassen
// Geknickter Bon: Preise eine Zeile verrutscht. Die Summe stimmt trotzdem, die App muss es selbst merken und zurückschieben
for (const zeilen of [['PENNY', 'EUR', 'TOASTBROT', 'KETCHUP 0,99 B', 'HAFERFLOCKEN 1,59 B', 'EE 0,69 B', 'SUMME 3,27', 'Karte 3,27'], ['EDEKA', 'EUR', 'TOASTBROT 0,99 B', 'KETCHUP', 'HAFERFLOCKEN 1,59 B', '0,69 B', 'SALATGURKE 0,69 B', 'SUMME 3,96', 'Karte 3,96']]) {
  const r = X.bonZerlegen(zeilen); assert.equal(r.stimmt, false); assert.deepEqual([...r.l].slice(0, 3).map(x => [x.w, x.p]), [['toast', 99], ['ketchup', 159], ['haferflocken', 69]]); assert.ok(r.l[1].f && r.l[2].f);
}
{ const r = X.bonZerlegen(['EDEKA', 'EUR', 'G66G ZUCKER 1KG 0,89 B', 'SUMME 0,89']); assert.equal(r.l[0].n, 'G&G ZUCKER 1KG'); }
// Geteilte Bons: Kaufdatum, Prüfung fremder Daten
{ const jetzt = Date.parse('2026-12-30T12:00'); assert.equal(X.bonTag(['Tel 01.23.45', '29.12.2026 17:42'], jetzt), '2026-12-29'); assert.equal(X.bonTag(['29.12.26'], jetzt), '2026-12-29'); assert.equal(X.bonTag(['27.12.2024', '31.02.2026', '15.01.2027'], jetzt), '');
  const gut = ['penny', 'Eiweißbrot', '', 500, 'g', 199, '2026-12-30', 'eiweissbrot']; assert.equal(X.geteiltLesen([gut, null, 5, ['dm', ...gut.slice(1)], ['constructor', ...gut.slice(1)], [...gut.slice(0, 5), -1, ...gut.slice(6)], [...gut.slice(0, 7), '<b>']]).length, 1); assert.equal(X.geteiltLesen({}).length, 0); assert.equal(X.geteiltLesen([gut])[0].r, 1);
  const zeig = (tag, ...l) => { X.preiseSetzen({a: {l: [{k: 'penny', n: 'Butter', b: '', m: 250, e: 'g', p: 169}]}, g: {l: X.geteiltLesen(l)}}); return X.preiseIn({w: 'butter', q: 1}, 'penny', {tag, eigene: []}).map(q => q.p); };
  const b = (m, w = 'butter', n = 'Butter mild') => ['penny', n, '', m, m ? 'g' : '', 149, '2026-12-20', w];
  assert.deepEqual([...zeig('2026-12-30', b(250))], [149, 169]); assert.deepEqual([...zeig('2027-02-10', b(250))], [169]); assert.deepEqual([...zeig('2026-12-30', b(0))], [169]); // frisch mit Größe zählt mit, alt oder ohne Größe nur für Lücken
  zeig('2026-12-30', b(0, 'ketchup', 'KETCHUP')); assert.equal(X.preiseIn({w: 'ketchup', q: 1}, 'penny', {tag: '2026-12-30', eigene: []})[0].p, 149);
  assert.ok(Object.keys(X.WAREN).every(w => /^[a-z0-9]{1,30}$/.test(w))); }
// Abgekürzte Bon-Namen
assert.deepEqual([...X.KUERZEL].filter(x => !X.WAREN[x.w]).map(x => x.w), []);
for (const [n, w] of Object.entries({'Happy End Küro': 'kuechenrolle', 'Happy End Toipa': 'klopapier', 'Nestle Choco': 'cerealien', 'Pretzel To Krae': 'salzstangen', 'schuettel. panca': 'backmischung', 'Brot Bauernkru': 'brot', 'Proteinpudd. Van': 'proteinpudding', 'XXL Schinkenw': 'speck', 'Schinkenwurst': 'lyoner', 'Cherry Romatom': 'cherrytomate', 'Romasalat': 'salat', 'Frucht Schnitte': '', 'Rucola': 'rucola', 'GL FK Kräuter150g': 'frischkaese', 'HP Pudd.Choc': 'proteinpudding', 'MI Pizza 2ST 4 Käse 680 g': 'pizza', 'WagnerPiccoliniSalami270g': 'pizza', 'Priva Spuelmi. Balsam 500ML': 'spuelmittel', 'BO-Laugenbreze 1 ST': 'laugenbrezel', 'Kromb. Spezi 0,5l': 'cola', 'Thymian gerebelt': 'gewuerze', 'Fav.Rec.Topa 3lg. 8x220BL': 'klopapier', 'Power Red 24 ST': '', 'Tragetasche': '', 'Wasserkocher-0516933': '', 'Leggings 0523572': ''})) assert.equal(X.wareSuchen(n, 'penny', 0), w, n);
X.preiseSetzen({a: {l: [{k: 'penny', n: 'Knusper Pretzels Salz', b: 'Bravo', m: 250, e: 'g', p: 99, w: 'salzstangen'}, {k: 'penny', n: 'Butter', b: '', m: 250, e: 'g', p: 159}]}}); assert.equal(X.wareVergleich('KNUSP PRETZ', 'penny', 99)[0].w, 'salzstangen'); assert.equal(X.wareVergleich('', 'penny').length, 0);
// Laden am Einkauf erraten, wenn der Name fehlt
{ const p = (k, n, c) => ({k, f: n, p: c}), L = [p('penny', 'happy end kuechenrolle', 225), p('penny', 'proteinpudding vanille', 99), p('lidl', 'proteinpudding vanille', 119)], b = (...l) => l.map(([n, p]) => ({n, p}));
  assert.equal(X.ladenRaten(b(['Happy End Kuero', 225], ['Proteinpudd. Van', 99]), L), 'penny'); assert.equal(X.ladenRaten(b(['GL Milch', 95], ['BE Mais', 79]), []), 'netto'); assert.equal(X.ladenRaten(b(['Happy End Kuero', 225]), L), ''); assert.equal(X.ladenRaten(b(['Banane', 100], ['Gurke', 50]), L), ''); assert.equal(X.ladenRaten([], L), ''); }
console.log('Alle Tests bestanden');
