// Prüft den Prospekt-Leser mit nachgebauten Seiten: node test/prospekt.mjs
import assert from 'assert/strict'; import {seiteLesen, zeitraum} from '../src/prospekt.mjs'; import {woche, auswerten, einrechnen, kennung} from '../src/sammeln.mjs';
const T = l => ({w: 480, h: 800, i: l.map(([t, x, y, g]) => ({t, x, y, g, b: t.length * g * .5, r: 0}))});
const einer = l => { const r = seiteLesen(T(l)); assert.equal(r.length, 1, JSON.stringify(r)); return r[0]; };
// Netto: Euro und Cent getrennt, App-Preis, UVP
const netto = [['Philadelphia', 313, 426, 9], ['Frischkäse/-', 313, 436, 9], ['zubereitung', 313, 446, 9], ['gekühlt,', 313, 456, 7.5], ['versch. Sorten', 313, 465, 7.5], ['195 g', 313, 475, 7.5], ['(5.08 / kg)', 313, 485, 7], ['(App: 4.51 / kg)', 313, 494, 7], ['0.', 312, 540, 26], ['88', 333, 531, 15.1], ['*', 349, 528, 9.9], ['–61%', 327, 559, 12], ['0.', 259, 555, 23.5], ['99', 278, 548, 13.6], ['2.29', 284, 560, 6.5], ['–56%', 266, 532, 13]];
{ const o = einer(netto); assert.deepEqual([o.p, o.x, o.m, o.s], [99, 88, 195, 229]); assert.match(o.n, /^Philadelphia/); }
// Penny: alter Preis mit Prozentzeichen
{ const o = einer([['NATURGUT', 17, 300, 7.5], ['Bio Reibekäse*', 17, 308, 7.5], ['je 150 g', 17, 316, 7.5], ['(1 kg = 8.60)', 17, 324, 7.5], ['-18%', 60, 330, 16], ['1.29', 50, 360, 22], ['1.59', 95, 368, 9]]); assert.deepEqual([o.b, o.n, o.p, o.s, o.m], ['NATURGUT', 'Bio Reibekäse', 129, 159, 150]); }
// ALDI Nord: „kg = 5.08“ ohne die 1 davor; Kaufland: 24 x 0,33 l
assert.equal(einer([['MILSANI', 20, 100, 10], ['Butter', 20, 114, 15], ['250-g-Packung', 20, 126, 8], ['(kg = 5.96)', 20, 135, 8], ['1.', 90, 130, 30], ['49', 105, 122, 22]]).p, 149);
assert.deepEqual((o => [o.p, o.m])(einer([["BECK'S", 20, 209, 8], ['Pils oder Gold', 20, 219, 8], ['(+ 3.10 Pfand)', 20, 226, 6], ['je Ka. 20 x', 20, 233, 6], ['0,5-l-Fl.', 20, 241, 6], ['(1 l = 1.00)', 20, 248, 6], ['9.99', 60, 290, 40]])), [999, 10000]);
// Der falsche Preis nebenan passt nicht zum Grundpreis: lieber nichts als etwas Falsches
assert.equal(seiteLesen(T([['MILSANI', 20, 100, 10], ['Butter', 20, 114, 15], ['250-g-Packung', 20, 126, 8], ['(kg = 5.96)', 20, 135, 8], ['3.49', 90, 130, 30]])).length, 0);
// Kilopreis gilt für das Abtropfgewicht (Meica: 190 g × 15,74 = 2,99), gespeichert wird die ganze Packung
{ const o = einer([['MEICA', 168, 638, 7.5], ['Mini Wini*', 168, 646, 7.5], ['je 380 g,', 168, 654, 7.5], ['Abtropfgewicht', 168, 662, 7.5], ['= 190 g', 168, 670, 7.5], ['(1 kg = 15.74)', 168, 678, 7.5], ['4.99', 260, 640, 22], ['2.99', 110, 740, 22]]); assert.deepEqual([o.p, o.m], [299, 380]); }
// Zeitraum und Jahreswechsel
assert.deepEqual(zeitraum([T([['Montag 28.12. – Samstag 02.01.27', 10, 10, 14]])], '2026-12-28'), ['2026-12-28', '2027-01-02']); assert.deepEqual(zeitraum([T([['4.1. bis 9.1.', 10, 10, 14]])], '2027-01-04'), ['2027-01-04', '2027-01-09']);
assert.deepEqual(woche('kw53_2026_penny_prospekt_1.pdf'), ['2026-12-28', '2027-01-02']); assert.deepEqual(woche('kw01_2027_netto_markendiscount_hz01.pdf'), ['2027-01-04', '2027-01-09']); assert.deepEqual(woche('kw53_2026_lidl_aktionsprospekt_28_12_2026_02_01_2027_e.pdf'), ['2026-12-28', '2027-01-02']);
assert.equal(kennung('penny/kw52_2026_penny_prospekt_1451270.pdf'), kennung('penny/kw53_2026_penny_prospekt_1451270.pdf'));
// Bestand: gleiche Woche zählt einmal, neue Woche zählt weiter, tiefster Preis bleibt
{ const f = (t, p, s = 0) => ({k: 'penny', n: 'Bio Reibekäse', b: 'NATURGUT', m: 150, e: 'g', p, x: 0, v: t, t, s}); let l = einrechnen([], [f('2026-11-07', 119), f('2026-11-07', 119), f('2026-12-05', 129, 159)]); assert.equal(l.length, 1); assert.deepEqual([l[0][5], l[0][8], l[0][9], l[0][10]], [129, 119, 2, 159]); l = einrechnen(l, [f('2026-12-05', 129)]); assert.equal(l[0][9], 2); }
assert.equal(auswerten('netto', 'kw53_2026_netto_x.pdf', [T(netto)])[0].t, '2027-01-02');
// Danach meldet die Webseite für dieselbe Woche nur den App-Preis: der Preis ohne App bleibt, in einer neuen Woche nicht
{ const f = (v, t, p, x = 0) => ({k: 'penny', n: 'Schokolade', b: 'MILKA', m: 90, e: 'g', p, x, v, t, s: 0}), l = einrechnen(einrechnen([], [f('2026-12-28', '2027-01-02', 95)]), [f('2026-12-28', '2027-01-02', 0, 75)]);
  assert.deepEqual([l[0][5], l[0][12], l[0][9]], [95, 75, 1]); assert.deepEqual((z => [z[5], z[12], z[9]])(einrechnen(l, [f('2027-01-04', '2027-01-09', 0, 69)])[0]), [0, 69, 2]); }
console.log('Prospekt-Leser: alle Tests bestanden');
// Alter Preis aus dem Prozentwert: nur wenn er eindeutig ist
{ const {ausProzent} = await import('../src/prospekt.mjs'); const a = (await import('assert')).default; a.equal(ausProzent(179, 56), 409); a.equal(ausProzent(299, 37), 0); a.equal(ausProzent(99, 50), 199); }
