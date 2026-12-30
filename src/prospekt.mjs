// Liest Preise aus dem Text eines Prospekts. Eingabe: Seiten {w, h, i: [{t Text, x, y, g Schriftgröße, b Breite, r gedreht}]}
// Ein Preis zählt nur, wenn er zur Packung passt: Menge × Grundpreis („250 g“, „1 kg = 5.96“) muss den Preis ergeben.
const zahl = s => parseFloat(String(s).replace(',', '.').replace(/[-–]$/, '0'));
const EIN = {kg: ['g', 1000], g: ['g', 1], l: ['ml', 1000], liter: ['ml', 1000], ml: ['ml', 1], cl: ['ml', 10]};
const Z = '(\\d+(?:[.,](?:\\d+|[-–]))?)', E = '(kg|g|ml|cl|liter|l)(?![a-zäöüß])';

/** Preise einer Seite. „1.“ + „69“ steht oft als zwei Texte da. */
function preiseFinden(l) {
  const aus = [], weg = new Set();
  for (const a of l) {
    if (a.r || a.g < 6) continue; let m = a.t.match(/^(?:nur |ab |je |statt |UVP |App )?-?(\d{1,2}|-)[.,](\d\d)\s?[*€]?\d?$/);
    if (m && !/^\d\d\.\d\d$/.test(a.t) || m && +m[2] > 12 || m && a.g > 14) { aus.push({p: +((m[1] === '-' ? 0 : +m[1]) * 100 + +m[2]), x: a.x, y: a.y, g: a.g, b: a.b, uvp: /UVP/.test(a.t)}); weg.add(a); continue; }
    m = a.t.match(/^(\d{1,2})[.,]\s?[-–]\s?\*?$/); if (m) { aus.push({p: +m[1] * 100, x: a.x, y: a.y, g: a.g, b: a.b}); weg.add(a); continue; }
    m = a.t.match(/^(\d{1,2})[.,]$/); if (!m) continue;
    const c = l.filter(c => c !== a && !c.r && /^(\d\d|[-–])\s?\*?$/.test(c.t) && c.x >= a.x + a.g * .25 && c.x <= a.x + a.g * 1.9 && Math.abs(c.y - a.y) <= a.g * .55 && c.g <= a.g * 1.15 && c.g >= a.g * .35).sort((p, q) => Math.abs(p.x - a.x - a.b) - Math.abs(q.x - a.x - a.b))[0];
    if (c) { aus.push({p: +m[1] * 100 + (/\d/.test(c.t) ? parseInt(c.t) : 0), x: a.x, y: a.y, g: a.g, b: c.x + c.b - a.x}); weg.add(a); weg.add(c); }
  }
  for (const q of aus) q.uvp = q.uvp || l.some(c => /^(UVP|UVP:)$/.test(c.t.trim()) && Math.abs(c.y - q.y) < q.g * 1.3 + 3 && Math.abs(c.x - q.x) < 45);
  const da = new Set(); return {preise: aus.filter(q => { const s = q.p + '|' + Math.round(q.x / 3) + '|' + Math.round(q.y / 3); return !da.has(s) && da.add(s); }), weg};
}
/** Kleiner Text, der untereinander steht, gehört zusammen */
function bloecke(l) {
  const t = l.filter(a => !a.r && a.g >= 5 && a.g <= 15).sort((a, b) => a.y - b.y || a.x - b.x), zeilen = [];
  for (const a of t) { const z = zeilen.find(z => Math.abs(z.y - a.y) <= 1.5 && Math.abs(z.g - a.g) < 1.2 && a.x >= z.x && a.x - (z.x + z.b) < a.g * .7 && a.x - (z.x + z.b) > -3); if (z) { z.t += (/[-–]$/.test(z.t) || /^[-–,.]/.test(a.t) || a.x - z.x - z.b < 1.2 ? '' : ' ') + a.t; z.b = a.x + a.b - z.x; } else zeilen.push({...a}); }
  const aus = []; for (const z of zeilen) { const b = aus.filter(b => { const u = b.z[b.z.length - 1]; return Math.abs(b.x - z.x) <= 2.5 && z.y - u.y > 1 && z.y - u.y <= Math.max(u.g, z.g) * 1.55 + 1 && !(z.g > u.g + .7 && /=|\d\s?(g|kg|l|ml)\b|\)$/.test(u.t)); }).pop(); if (b) b.z.push(z); else aus.push({x: z.x, z: [z]}); }
  return aus.map(b => ({...b, y: b.z[0].y, u: b.z[b.z.length - 1].y, w: Math.max(...b.z.map(z => z.b))}));
}
const TEILWORT = /^(quark|scheiben|käse|creme|saft|getränk|joghurt|jogurt|brot|brötchen|wurst|würst|schinken|filet|steak|schnitzel|salat|suppe|sauce|pudding|schnecke|auswahl|aufschnitt|speise|milch|butter|gummi|mix|drink|beeren|tomaten|kartoffeln|nudeln|chips|kuchen|stollen|gebäck|zubereitung|schokolade|riegel|pralinen|kaffee|bohnen|tücher|papier|mittel|reiniger|fleisch|hack|spieß|braten|keule|brust|würfel|streifen|stäbchen|eis|torte|teig|wasser|tee|öl|essig|salz|ringe|bällchen|taschen|rolle|sticks|paste|aufstrich|konfitüre|honig|flocken|kerne|nüsse|mischung|trauben|birnen|äpfel|kohl|gemüse|frucht|früchte)/;
const kleben = z => z.reduce((s, x) => !s ? x : /[a-zäöüß]-$/.test(s) && /^[a-zäöüß]/.test(x) && !/^(und|oder|bzw)\b/.test(x) ? s.slice(0, -1) + x : /-$/.test(s) ? s + x : /[a-zäöüß]{3}$/.test(s) && !/(e|en|er|es|em|ig|isch)$/.test(s.split(' ').pop().toLowerCase().replace(/^(käse|butter|erdbeer|vollkorn)$/, 'x')) && TEILWORT.test(x) ? s + x : s + ' ' + x, '');
/** Grundpreise eines Blocks: [{von, bis, je, e, app}] in Cent je `je` Gramm oder Milliliter */
function grundpreise(t) {
  const aus = [];
  for (const m of t.matchAll(new RegExp('\\(?((?:mit )?(?:App|Kaufland Card|XTRA|Lidl Plus)[^()\\d]{0,14})?\\(?(?<![\\d.,]\\s?-?)(?:\\b(100|1)\\s?-?)?' + E + '\\s?=\\s?€?\\s?' + Z + '(?:\\s?€?\\s?[-–/]\\s?' + Z + ')?', 'gi'))) { const [e, f] = EIN[m[3].toLowerCase()]; aus.push({von: zahl(m[4]) * 100, bis: zahl(m[5] || m[4]) * 100, je: +(m[2] || 1) * f, e, app: !!m[1]}); }
  for (const m of t.matchAll(new RegExp('\\(((?:App|DC-Preis)[^()\\d]{0,8})?' + Z + '(?:\\s?[-–]\\s?' + Z + ')?\\s?/\\s?(100\\s?)?' + E, 'gi'))) { const [e, f] = EIN[m[5].toLowerCase()]; aus.push({von: zahl(m[2]) * 100, bis: zahl(m[3] || m[2]) * 100, je: (m[4] ? 100 : 1) * f, e, app: !!m[1]}); }
  return aus.filter(g => g.von > 0).map(g => g.von <= g.bis ? g : {...g, von: g.bis, bis: g.von});
}
/** Packungsgröße: {m, bis, e} */
function packung(t) {
  const o = t.replace(/\([^)]*[=/][^)]*\)?/g, ' ').replace(/\b(\d)\.(\d{3})(?=\s?-?\s?(g|ml)\b)/g, '$1$2');
  let m = o.match(new RegExp('(\\d+)\\s?[x×]\\s?' + Z + '\\s?-?\\s?' + E, 'i')); if (m) { const [e, f] = EIN[m[3].toLowerCase()], w = m[1] * zahl(m[2]) * f; return {m: w, bis: w, e}; }
  m = o.match(new RegExp(Z + '\\s?-?\\s?' + E + '?\\s?(?:[-–/]|bis|oder)\\s?' + Z + '\\s?-?\\s?' + E, 'i')); if (m) { const [e, f] = EIN[m[4].toLowerCase()], v = EIN[(m[2] || m[4]).toLowerCase()]; const a = zahl(m[1]) * v[1], b = zahl(m[3]) * f; if (a > 0 && b > 0 && v[0] === e && b / a < 12 && a / b < 12) return {m: Math.min(a, b), bis: Math.max(a, b), e}; }
  m = o.match(new RegExp(Z + '\\s?-?\\s?' + E, 'i')); if (m && zahl(m[1]) > 0) { const [e, f] = EIN[m[2].toLowerCase()], w = zahl(m[1]) * f; return {m: w, bis: w, e}; }
  m = o.match(/\bje\s?(100\s?-?\s?g|kg|liter)\b/i); if (m) { const w = /^100/.test(m[1]) ? 100 : 1000; return {m: w, bis: w, e: /liter/i.test(m[1]) ? 'ml' : 'g'}; }
  return null;
}
const ENDE = /^(\(|je\b|ca\.|versch|\d+([.,]\d+)?\s?-?\s?(g|kg|ml|l|liter|stück|x)\b|zzgl|kl\. |klasse|ursprung|gekühlt|tiefgek|aus |mit |ohne |in |im |z\. ?b|\d+ ?% ?vol|\d+ vol|oder |weitere |dauer|inkl|qualität|\+|Packung|Sorten|hergestellt|xxl|angebot|natur|unwiderst|besonders|fein|nach |ideal|perfekt|zum |für |-\d)/i;
/** Name = die ersten Zeilen bis zur Beschreibung. Großgeschriebenes davor ist die Marke. */
function name(b) {
  const z = b.z.filter(z => !/^(aktion|knüller|neu|bio|tipp|xtra|aus deutschland|deutschland|top|nur|hit|preis|online|je|statt)\b[!:]?$/i.test(z.t.trim())); if (!z.length) return null; const g = z[0].g, l = [];
  for (const x of z) { const t = x.t.trim(); if (l.length && (ENDE.test(t) || x.g < g - .6 && !/-$/.test(l[l.length - 1]))) break; if (!l.length && ENDE.test(t) && !/^(mit|natur|fein|bio)/i.test(t)) return null; l.push(t.replace(/,?\s*versch\..*$/i, '')); if (l.length > 4 || /\*$/.test(t)) break; }
  let n = kleben(l).replace(/[*®™¹²³]+/g, '').replace(/\s+/g, ' ').replace(/[,;:–-]+$/, '').trim(), m = n.match(/^((?:[A-ZÄÖÜ0-9&’'´`.!+-]{2,}\s+)+)(?=[A-ZÄÖÜa-zäöü0-9][a-zäöüß.])/), k = '';
  if (m) { k = m[1].trim(); n = n.slice(m[0].length).trim(); } if (n === n.toUpperCase() && !k) n = n.charAt(0) + n.slice(1).toLowerCase();
  return n.length < 3 || n.length > 80 || !/[a-zäöü]{3}/i.test(n) || /^(mo|di|mi|do|fr|sa)[.,]|angebot|gültig|filiale|\bwww|lidl\.de|preis|artikel|sparen|rabatt|payback|coupon|gewinn|\d{1,2}\.\d{1,2}\.|pfand|entspricht|lidl plus|je stück|kaufen|gratis|geschenk/i.test(n) ? null : {n, b: k};
}
/** Alter Preis aus „-58 %“: nur wenn beim gerundeten Prozentwert genau ein üblicher Preis (endet auf 9) möglich ist */
export function ausProzent(p, w) {
  const l = []; for (let s = p + 1; s <= p / (1 - (w + .5) / 100) + 1; s++) if (Math.abs((1 - p / s) * 100 - w) <= .5 && s % 10 === 9) l.push(s);
  return l.length === 1 ? l[0] : 0;
}
/** Eine Seite -> [{n, b, p, m, e, s alter Preis, uvp, x Preis nur mit App, pz Rabatt ohne aufgedruckten alten Preis}] */
export function seiteLesen(s) {
  const {preise, weg} = preiseFinden(s.i), bl = bloecke(s.i.filter(a => !weg.has(a))), aus = [], belegt = new Set();
  const fern = (b, q) => { const px = q.x + q.b / 2, dx = Math.max(b.x - px, 0, px - (b.x + b.w)), dy = Math.max(b.y - q.y, 0, q.y - b.u); return Math.hypot(dx, dy); };
  const weit = Math.min(s.w, s.h) * .45, prozent = s.i.map(a => /^\d\d$/.test(a.t) && s.i.some(c => c.t.trim() === '%' && Math.abs(c.y - a.y) < 2 && c.x > a.x && c.x - a.x < a.g * 1.6) ? {...a, t: '-' + a.t + '%'} : a).map(a => ({m: a.t.match(/^[-–]\s?(\d\d)\s?%$/), x: a.x, y: a.y})).filter(a => a.m).map(a => ({...a, w: +a.m[1]}));
  // Mehrere Preise passen? Der nächste große gewinnt
  const passend = (b, g, k) => { const soll = [[k.m * g.bis / g.je, k.m], [k.bis * g.von / g.je, k.bis]], tol = k.bis * .55 / g.je + .7; return preise.filter(q => !q.uvp && soll.some(([w]) => Math.abs(q.p - w) <= tol) && fern(b, q) < weit).sort((p, q) => fern(b, p) - fern(b, q) - (p.g - q.g))[0]; };
  for (const b of bl) {
    const t = kleben(b.z.map(z => z.t)), k = packung(t), g = grundpreise(t); if (!k || !g.length) continue; const nm = name(b); if (!nm) continue;
    const ab = t.match(/abtropf[a-zäöü\s-]*[=:]?\s*(\d{2,4})\s?-?\s?g\b/i) || t.match(/(\d{2,4})\s?-?\s?g\s?-?\s?abtropf/i); if (ab && +ab[1] < k.m) { k.voll = k.m; k.m = k.bis = +ab[1]; } // der Kilopreis gilt hier für das Abtropfgewicht
    const nurE = g.filter(x => x.e === k.e), q = nurE.filter(x => !x.app).map(x => passend(b, x, k)).find(Boolean), x = nurE.filter(x => x.app).map(x => passend(b, x, k)).find(Boolean); if (!q && !x) continue;
    const o = {...nm, p: q ? q.p : 0, m: Math.round(k.voll || k.m), e: k.e}, h = q || x; if (x && (!q || x.p < q.p)) o.x = x.p; belegt.add(h);
    // Alter Preis: steht daneben, ist höher und passt zum Prozentzeichen
    const alt = preise.filter(a => a !== h && a.p > h.p * 1.04 && a.g < h.g && Math.hypot(a.x - h.x, a.y - h.y) < h.g * 1.6 + 25).map(a => ({a, w: prozent.filter(r => Math.hypot(r.x - h.x, r.y - h.y) < h.g * 2 + 40).some(r => Math.abs((1 - h.p / a.p) * 100 - r.w) <= 1.01)})).filter(a => a.w)[0];
    if (alt) { o.s = alt.a.p; if (alt.a.uvp) o.uvp = 1; }
    else if (q) { const r = prozent.filter(r => Math.hypot(r.x - h.x, r.y - h.y) < h.g * 1.6 + 20); // steht irgendein höherer Preis daneben, ist unklar, worauf sich der Rabatt bezieht
      if (r.length === 1 && !preise.some(a => a !== h && a.p > h.p && Math.hypot(a.x - h.x, a.y - h.y) < h.g * 2 + 40) && !s.i.some(a => /UVP|statt|einzelpreis|ab \d/i.test(a.t) && Math.hypot(a.x - h.x, a.y - h.y) < h.g * 2 + 40)) o.pz = r[0].w; }
    aus.push(o);
  }
  // Ohne Grundpreis (je Stück, je kg): nur wenn genau ein freier Preis ganz in der Nähe steht und dieser Block ihm am nächsten ist
  const frei = preise.filter(q => !belegt.has(q) && !q.uvp && q.g >= 15), ohne = bl.filter(b => { const t = kleben(b.z.map(z => z.t)); return !grundpreise(t).length && /\bje\s?(kg|stück|1-kg|1 kg|1-l|liter|bund)|\b1\s?-?\s?(kg|l|liter)\b|\bstück\b/i.test(t) && name(b); });
  for (const b of ohne) {
    const l = frei.map(q => [fern(b, q), q]).sort((a, b) => a[0] - b[0]); if (!l.length || l[0][0] > 62 || l[1] && l[1][0] < l[0][0] * 1.35 + 6 && l[1][1].p !== l[0][1].p) continue; const q = l[0][1];
    if (bl.some(c => c !== b && name(c) && c.z.length > 1 && fern(c, q) < l[0][0] * 1.2 + 4)) continue; const t = kleben(b.z.map(z => z.t)), k = packung(t) || (/bund|stück/i.test(t) ? {m: +(t.match(/(\d+)\s?(?:er|stück)/i) || [0, 1])[1], e: 'st'} : null); if (!k) continue;
    const o = {...name(b), p: q.p, m: Math.round(k.m), e: k.e, u: 1}; const alt = preise.find(a => a.p > q.p * 1.04 && a.g < q.g && Math.hypot(a.x - q.x, a.y - q.y) < q.g * 1.6 + 25 && prozent.some(r => Math.hypot(r.x - q.x, r.y - q.y) < q.g * 2 + 40 && Math.abs((1 - q.p / a.p) * 100 - r.w) <= 1.01)); if (alt) { o.s = alt.p; if (alt.uvp) o.uvp = 1; }
    aus.push(o);
  }
  return aus;
}
/** Gilt die Seite dauerhaft und nicht nur als Angebot? */
export const dauerhaft = s => s.i.some(a => /dauerhaft im (sortiment|preis)|immer günstig|dauerhaft (günstig|gesenkt)/i.test(a.t) && a.g >= 10);
/** Zeitraum der Seite: häufigste Angabe „28.12. … 02.01.“. `nahe` = Tag, in dessen Nähe er liegt (für das Jahr). */
export function zeitraum(seiten, nahe) {
  const mitte = new Date(nahe + 'T12:00'), j = mitte.getFullYear(), d = (t, mo) => [j - 1, j, j + 1].map(y => `${y}-${mo.padStart(2, '0')}-${t.padStart(2, '0')}`).sort((a, b) => Math.abs(new Date(a) - mitte) - Math.abs(new Date(b) - mitte))[0];
  const n = {}; for (const s of seiten) for (const m of s.i.map(a => a.t).join(' ').matchAll(/(\d{1,2})\.\s?(\d{1,2})\.(?:\d\d(?:\d\d)?)?\s*(?:[-–]|bis)\s*(?:[A-Za-z]+[.,]*\s*)?(\d{1,2})\.\s?(\d{1,2})\./g)) { const k = d(m[1], m[2]) + '|' + d(m[3], m[4]), [v, b] = k.split('|'), tage = (new Date(b) - new Date(v)) / 864e5; if (tage >= 1 && tage <= 8) n[k] = (n[k] || 0) + 1; }
  const b = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return b ? b[0].split('|') : null;
}
