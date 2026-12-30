// Liest öffentliche Kassenbons aus Open Prices (prices.openfoodfacts.org, Lizenz ODbL). Ergebnis: daten/bons.json (Startbestand) und web/bons.json
// Gespeichert werden nur Laden, Artikel, Preis und Datum. Nie Ort, Uhrzeit oder wer den Bon hochgeladen hat.
import fs from 'fs'; import vm from 'vm';
const l = n => fs.readFileSync(new URL(n, import.meta.url), 'utf8');
const c = vm.createContext({console, URL}); vm.runInContext(['quellen.js', 'waren.js', 'rechnen.js', 'bon.js'].map(l).join('\n') + ';globalThis.X={WAREN,falten,wareRaten,bonMenge,mengeAus}', c); const X = c.X;
const API = 'https://prices.openfoodfacts.org/api/v1/', TAGE = 365, iso = d => new Date(d).toISOString().slice(0, 10);
export const laden = o => { const m = (o && o.osm_brand) || '', t = (m + ' ' + ((o && o.osm_name) || '')).toLowerCase(); return /marktkauf/.test(t) ? 'markt' : /edeka|e center/.test(t) ? 'edeka' : /netto/.test(t) && m !== 'Netto' ? 'netto' : /penny/.test(t) ? 'penny' : /\brewe\b/.test(t) ? 'rewe' : /lidl/.test(t) ? 'lidl' : /kaufland/.test(t) ? 'kauf' : /aldi nord/.test(t) ? 'nord' : ''; };
/** Abkürzungen der Eigenmarken am Zeilenanfang */
const MARKEN = {rewe: [[/^ja ?! ?|^ja (?=[a-zäöü])/i, 'ja!'], [/^rewe bio ?/i, 'REWE Bio'], [/^rewe (?:beste wahl|bw) ?/i, 'REWE Beste Wahl']], edeka: [[/^(bio )?g ?& ?g\b\.? ?/i, 'Gut & Günstig'], [/^(bio )?e\. ?bio\b ?/i, 'EDEKA Bio'], [/^herz(?:st)?\. ?/i, 'EDEKA Herzstücke']], kauf: [[/^klc\. ?/i, 'K-Classic'], [/^kbio\.? ?/i, 'K-Bio'], [/^kveg\.? ?/i, 'K-take it veggie'], [/^k\. ?(?=[a-zäöü])/i, 'K-Classic']], penny: [[/^s\. ?fabio ?/i, 'San Fabio']], netto: [[/^gl (?=[a-z])/i, 'Gutes Land'], [/^ne (?=[a-z])/i, '']]};
const NIE = /pfand|leergut|beleg|tasche|gutschein|coupon|rabatt|storno|summe|treue|aktion|angebot|reduziert|glueckwunsch|spende|\bbrief|zeitung|magazin/;
/** Klingt nach der Ware, ist es aber nicht (gekürzte Namen verleiten dazu) */
const FALSCH = {thunfisch: /aufstr/, nudeln: /udon/, babybrei: /griess/, butter: /k(?:ae|a)?se|knobl|aroma|keks|croiss|toast|mandel/, sahne: /hafer|soja|veg|pudding|joghurt|hering|bonbon/, tortellini: /bolog/, haehnchen: /schinken|aufschn|salat|wurst/, mozzarella: /tomate/, kakaopulver: /\bh-|1,8|drink/, cola: /\bz\b|\bz\.|zero|light/, kinderriegel: /limo|saft/, milch: /schnitte|brot|broet|reis|kakao|schok|creme/, toast: /kaese|ham|salami/, eier: /nudel|spaetz|likoer|pfann|salat|schok/, reis: /waffel|nudel|milch/, wasser: /melone/};
/** Bei Obst und Gemüse darf neben dem Namen nur so etwas stehen */
const FRISCH = /^(?:bio|lose|loser?|stk?|stueck|kg|g|\d+(?:[.,]\d+)?(?:g|kg|st|er)?|wwf|rot|rote|gelb|gruen|weiss|braun|mini|klein|gross|dt|span|ital|holl|sl|vkl|kl|i|rispen?|vorgereift|reif|netz|schale|beutel|packung|vke|vse|xxl|qs|dem|demeter|festk|vorw|mehligk|speise|deutsche?|frische?|snack|cherry|mix|spitz|v|es|de|nl|natur|bund|topf)$/;
/** Eine ausgelesene Bonzeile -> Preis oder null */
export function zeile(k, d, z) {
  const f = X.falten(z.product_name), p = Math.round((z.price || 0) * 100), kilo = z.price_per === 'KILOGRAM';
  if (!f || z.type !== 'PRODUCT' || p < 9 || z.uncertain || z.price_is_discounted || (z.discount_type && z.discount_type !== 'NO_DISCOUNT') || NIE.test(f)) return null;
  let n = String(z.product_name).trim(), b = ''; for (const [r, m] of MARKEN[k] || []) if (r.test(n)) { b = m; n = n.replace(r, (m, bio) => typeof bio === 'string' ? bio : '').trim(); break; }
  const w = X.wareRaten(n); if (!w || n.length < 3) return null; const W = X.WAREN[w], m = kilo ? {m: 1000, e: 'g'} : X.bonMenge({n, w});
  if (kilo && W.e !== 'g') return null;
  const g = X.falten(n); if ((FALSCH[w] && FALSCH[w].test(g)) || (/milka|ritter ?sport/.test(g) && w !== 'schokolade') || /\+ ?\d/.test(z.product_name)) return null;
  if (W.g === 'og' && !g.replace(W.ja, ' ').split(/[\s./-]+/).filter(Boolean).every(t => FRISCH.test(t))) return null;
  if (!kilo && !m.m && !b && (W.g === 'fl' || /kaese|gouda|emmentaler|cheddar|parmesan|camembert/.test(w)) && (k === 'edeka' || k === 'rewe' || k === 'markt' || k === 'kauf')) return null; // Theke: abgewogen, der Preis sagt ohne Gewicht nichts
  const v = m.m && m.e === W.e ? p / m.m / (W.r / W.m) : p / W.r; if (v < .35 || v > (m.m ? 5 : 3)) return null; // verlesen oder etwas anderes
  return [k, n.slice(0, 60), b, m.m || 0, m.e || '', p, d, w];
}
/** Gleicher Artikel im selben Laden: der neueste Bon gilt. Alles über ein Jahr fliegt raus. */
export function einrechnen(alt, neu, heute = iso(Date.now())) {
  const ab = iso(Date.parse(heute) - TAGE * 864e5), je = new Map();
  for (const z of [...alt, ...neu]) { if (z[6] < ab || z[6] > heute) continue; const s = z[0] + '|' + X.falten(z[2] + z[1]) + '|' + z[3], a = je.get(s); if (!a || z[6] >= a[6]) je.set(s, z); }
  return [...je.values()].sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
}
export const text = b => `{"z":${b.z},"id":${b.id},"offen":${JSON.stringify(b.offen || [])},"l":[\n${b.l.map(z => JSON.stringify(z)).join(',\n')}\n]}\n`;
/** Holt neue Bons und arbeitet den Rückstand ab (b.offen: [Nummer, Laden, Datum]). Einer nach dem anderen mit Pause; lehnt der Server ab, ist sofort Schluss und der Rest wartet auf den nächsten Lauf. */
export async function bonsHolen(b, {hoechstens = 30, pause = 3000, hol = async u => { const r = await fetch(API + u, {headers: {'User-Agent': 'JustCart/1.0'}, signal: AbortSignal.timeout(20000)}); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }} = {}) {
  const j = await hol('proofs?type=RECEIPT&location__osm_address_country_code=DE&order_by=-id&size=100'), dazu = j.items.filter(x => x.id > b.id && x.date && laden(x.location)).map(x => [x.id, laden(x.location), x.date]);
  const offen = [...dazu, ...(b.offen || [])].sort((x, y) => (y[1] === 'markt') - (x[1] === 'markt')), neu = []; let n = 0;
  // Marktkauf zuerst: von dort ist sonst kaum etwas bekannt
  while (offen.length && n < hoechstens) { const [id, k, d] = offen[0]; await new Promise(r => setTimeout(r, pause));
    try { const i = await hol('receipt-items?size=100&proof_id=' + id); neu.push(...i.items.filter(z => !z.price_id && z.predicted_data).map(z => zeile(k, d, z.predicted_data)).filter(Boolean)); offen.shift(); n++; } catch (e) { console.log('::warning::Kassenbons: ' + e.message); break; } }
  console.log('Kassenbons gelesen', n, 'warten', offen.length, 'Preise', neu.length); return {z: Date.now(), id: Math.max(b.id, ...j.items.map(x => x.id)), offen, l: einrechnen(b.l, neu)};
}
