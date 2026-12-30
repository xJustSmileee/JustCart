/* ---------- Kassenbon lesen (läuft ganz auf dem Gerät, das Foto wird nirgends hochgeladen) ---------- */
const BON_LADEN = [[/markt\s?kauf/, 'markt'], [/kauf[lit]and/, 'kauf'], [/pen[nmh]{1,2}y/, 'penny'], [/\bnorma\b/, 'norma'], [/\b[li][il]d[li]\b/, 'lidl'], [/ede[kh]a|\be\s?center\b/, 'edeka'], [/\ba[li]d[il]\b/, 'aldi'], [/\bnetto\b|netto-online|netto marken/, 'netto']];
const BON_ENDE = /^\W*(?:su[mn]{1,2}e\b|gesa[mn]t|total|zu zahlen|betrag|zwischensu[mn]|endsu[mn]|sum\b|bar\b|karte|ec-|girocard|kartenzahlung|gegeben|r[uü]ckgeld|mwst|steuer)/i;
const BON_NICHT = /pfand|leergut|rabatt|coupon|gutschein|nachlass|preisvorteil|lidl plus|payback|ersparnis|storno|treuepunkt|tragetasche|^\W*(?:eur|€|tel|ust|datum|bon|kasse|filiale|str\.)\b/i;
const BON_ZAEHLT = /pfand|leergut|rabatt|coupon|gutschein|nachlass|preisvorteil|lidl plus|ersparnis|treue|tasche/i, BON_MINUS = /rabatt|coupon|gutschein|nachlass|preisvorteil|lidl plus|ersparnis|leergut/i;
const BON_STEUER = '\\s*(?:€|EUR)?\\s*(?:[A-Ea-e12]|AW|BW|4|8)?\\s*[*#]?\\s*[.\'`:;-]?\\s*$';
const BON_PREIS = new RegExp('(-\\s?)?(?<![\\d.,])(\\d{1,3}|[OoQ])\\s?[.,]\\s?([0-9OoQlISB]{2})(?!\\d)(\\s?-)?' + BON_STEUER);
const BON_OHNE = /\s(\d{1,2})\s?(\d{2})\s+[ABab]\s*\*?\s*$/; // Komma nicht erkannt: „199 A“, „1 99 A“
const bonZiffern = s => s.replace(/[OoQ]/g, '0').replace(/[lI]/g, '1').replace(/S/g, '5').replace(/B/g, '8');
/** Letzter Preis einer Zeile: {i: Stelle, p: Cent, u: unsicher} */
function bonPreis(z) {
  let m = z.match(BON_PREIS); if (m) return {i: m.index, p: (m[1] || m[4] ? -1 : 1) * (+bonZiffern(m[2]) * 100 + +bonZiffern(m[3])), u: /[^\d]/.test(m[2] + m[3])};
  m = z.match(/(?<![\d.,])(\d{1,3})[.,](\d{2})[84]\s*$/); if (m) return {i: m.index, p: +m[1] * 100 + +m[2], u: true}; // Steuerbuchstabe klebt am Preis: „1,57B“ -> „1,578“
  m = z.match(BON_OHNE); return m ? {i: m.index, p: +m[1] * 100 + +m[2], u: true} : null;
}
/** Laden im Kopf des Bons suchen. „Netto“ steht auch in jeder Steuertabelle, darum zählt es nur oben oder ausgeschrieben. */
function bonLaden(zeilen) {
  const f = zeilen.map(z => z.toLowerCase().replace(/0/g, 'o').replace(/[1|!]/g, 'l'));
  for (const [i, z] of f.entries()) {
    if (/mwst|brutto|steuer/.test(z)) continue; const t = BON_LADEN.find(([r, k]) => r.test(z) && (k !== 'netto' || i < 8 || /marken|online/.test(z))); if (!t) continue;
    if (t[1] !== 'aldi') return t[1]; const a = f.join('\n'); return /a[li]d[il]\W{0,3}(?:gmbh.{0,20})?s[uü]e?d/.test(a) ? 'sued' : /a[li]d[il]\W{0,3}(?:gmbh.{0,20})?nord/.test(a) ? 'nord' : 'aldi';
  }
  return '';
}
const BON_TAUSCH = {0: '8963', 1: '74', 2: '7', 3: '895', 4: '19', 5: '6893', 6: '580', 7: '12', 8: '03695', 9: '08534'};
/** Zeilen eines Bons -> {k: Laden oder '', l: [{n, p, kg, w, f, s}], summe, stimmt}. p = Preis je Stück in Cent, f = wirkt verlesen, s = über die Summe berichtigt */
function bonZerlegen(zeilen) {
  const k = bonLaden(zeilen), l = []; let vor = null, name = '', rest = 0, summe = 0, sicher = false;
  const geld = s => Math.round(parseFloat(s.replace(/\s/g, '').replace(',', '.')) * 100);
  const Z = zeilen.map(z => z.replace(/[|_~»«„“"]/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
  for (let i = 0; i < Z.length; i++) {
    const z = Z[i];
    if (BON_ENDE.test(z) && l.length) {
      if (/zwischensu/i.test(z)) continue;
      const alle = Z.slice(i, i + 12).map(x => (bonPreis(x) || {}).p).filter(p => p > 0); summe = (bonPreis(z) || bonPreis(Z[i + 1] || '') || {}).p || 0; sicher = alle.filter(p => p === summe).length > 1; break;
    }
    if (/\d\d[.:]\d\d[.:]\d{2,4}|\b\d\d:\d\d\b/.test(z)) { name = ''; continue; } // Datum, Uhrzeit
    // „2 x 0,99“ / „3 Stk x 1,29“ / „0,532 kg x 1,99 EUR/kg“ / „1,99 EUR/kg x 0,532 kg“ als eigene Zeile
    let m = z.match(/^(?:menge:?\s*)?(\d{1,2}(?:[.,]\d{1,3})?)\s*(kg|stk\.?|st\.?|stück)?\s*[x×*]\s*(\d{1,3}\s?[.,]\s?\d{2})(?!\d)/i), menge = m && m[1], preis = m && m[3];
    if (!m) { m = z.match(/^(\d{1,3}[.,]\d{2})\s*(?:€|eur)?\s*(\/\s?kg)?\s*[x×*]\s*(\d{1,2}(?:[.,]\d{3})?)\s*(kg|stk\.?|st\.?|stück)?(?![\d.,])/i); if (m) { menge = m[3]; preis = m[1]; } }
    if (m) {
      const nach = z.slice(m[0].length).replace(/^\s*(?:€|eur)?\s*(?:\/\s?(?:kg|st[a-zü.]*))?\s*/i, ''), r = nach.match(/^([^\d].*?[a-zäöüß]{2}.*?)\s+(-?\d{1,3}\s?[.,]\s?\d{2})/i), q = parseFloat(menge.replace(',', '.')), s = {p: geld(preis), kg: /kg/i.test(z), q}, ganz = Math.round(q * s.p), end = bonPreis(nach), l1 = l[l.length - 1];
      if (r) l.push({n: r[1].trim(), ...s, roh: geld(r[2])}); // Menge und Name in einer Zeile
      else if (l1 && !name && Math.abs(l1.roh - ganz) <= 1) Object.assign(l1, s, {u: false}); // gehört zur Zeile darüber
      else if (name && end) l.push({n: name, ...s, roh: end.p}); // Name stand allein darüber
      else vor = s;
      name = ''; continue;
    }
    const r = bonPreis(z); if (!r) { name = /[a-zäöüß]{3}/i.test(z) && !BON_NICHT.test(z) && z.length < 45 ? z : ''; continue; }
    let n = z.slice(0, r.i).trim(), p = r.p;
    if (p <= 0 || BON_NICHT.test(n)) { if (BON_ZAEHLT.test(n) || (p < 0 && l.length)) rest += BON_MINUS.test(n) ? -Math.abs(p) : p; vor = null; name = ''; continue; }
    let mal = n.match(/\s(\d{1,3}[.,]\d{2})\s*(?:€|EUR)?\s*[x×*]\s*(\d{1,2})$/i); if (!mal) { mal = n.match(/\s(\d{1,2})\s*[x×*]\s*(\d{1,3}[.,]\d{2})$/i); if (mal && mal[1] * geld(mal[2]) !== p) mal = null; } // „6x1,5l“ ist eine Packungsgröße
    const roh = p; let kg = false, q = 1, u = r.u; // Lidl: „Milch 0,99 x 2   1,98 A“
    if (mal) { n = n.slice(0, mal.index).trim(); const [a, b] = /[.,]/.test(mal[1]) ? [mal[1], mal[2]] : [mal[2], mal[1]]; p = geld(a); q = +b; if (p * q !== roh) u = true; } else if (vor && Math.abs(vor.p * vor.q - roh) <= 1) { p = vor.p; kg = vor.kg; q = vor.q; } else if (vor) u = true; // Menge passt nicht zum Preis: dazwischen fehlt eine Zeile
    vor = null; if (!/[a-zäöüß]{3}/i.test(n) && name) n = name; name = '';
    n = n.replace(/^\d{4,}\s+/, '').replace(/^[^a-zäöüß0-9]+/i, '').replace(/[\s.,:*=-]+$/, '');
    if (!/[a-zäöüß]{3}/i.test(n)) { rest += roh; continue; }
    l.push({n: n.slice(0, 60), p, kg, roh, q, u});
  }
  for (const x of l) { const w = WAREN[x.w = wareRaten(x.n)], r = !w ? 0 : !x.kg ? w.r : w.e === 'g' ? w.r / w.m * 1000 : 0; x.f = !!x.u || (!!r && (x.p > r * (x.kg ? 5 : 4) || x.p < r / 5)) || x.p > 15000; }
  const stand = () => l.reduce((s, x) => s + x.roh, rest); let stimmt = !!summe && stand() === summe;
  // Genau eine Ziffer verlesen? Dann verrät die Summe, welche. Nur wenn es genau eine Möglichkeit gibt.
  if (summe && !stimmt && l.length) {
    const fehlt = summe - stand(), wege = l.flatMap(x => { const t = String(x.roh).padStart(3, '0'); return [...t].flatMap((c, i) => [...BON_TAUSCH[c]].map(d => +(t.slice(0, i) + d + t.slice(i + 1)))).filter(v => v > 0 && v - x.roh === fehlt).map(v => ({x, v})); }), verd = wege.filter(w => w.x.f), w = verd.length === 1 ? verd[0] : sicher && !verd.length && wege.length === 1 ? wege[0] : null;
    if (w && (w.x.q === 1 || w.x.kg || Number.isInteger(w.v / w.x.q))) { w.x.roh = w.v; if (!w.x.kg) w.x.p = w.v / w.x.q; w.x.f = false; w.x.s = 1; stimmt = true; }
  }
  if (stimmt) for (const x of l) if (x.kg ? Math.abs(x.p * x.q - x.roh) <= 1 : x.p * x.q === x.roh) x.f = false;
  return {k, summe, stimmt, l: l.map(({n, p, kg, w, f, s}) => ({n, p, kg: !!kg, w, f, ...(s ? {s: 1} : {})}))};
}
/** Übliche Abkürzungen auf Bons (nach „falten“) */
const BON_LANG = [[/\b(?:dt|ital|span|holl|niederl|frz|franz|hkl|kl|sb)\. ?/g, ''], [/\bhae?hn?(?:ch)?\. ?-?/g, 'haehnchen'], [/\bgefl\. ?/g, 'gefluegel'], [/\bjog(?:h|hu|hur)?\. ?/g, 'joghurt '], [/\bkart\. ?/g, 'kartoffel'], [/\bschok?\. ?/g, 'schoko'], [/\b(?:vollk|vk)\. ?/g, 'vollkorn'], [/\bgem\. ?(?=hack|rind)/g, 'gemischtes '], [/\bhackfl\b\.? ?/g, 'hackfleisch '], [/\bschw\. ?/g, 'schweine'], [/\bri\. ?/g, 'rinder'], [/\berdb\. ?/g, 'erdbeer'], [/\bvollm\. ?/g, 'vollmilch'], [/\bfr\. ?/g, 'frische '], [/\blakt?\.? ?-?fr\.? ?/g, 'laktosefreie '], [/\bmin(?:eral)?\.? ?w(?:asser)?\b\.?/g, 'mineralwasser'], [/\bo-?saft/g, 'orangensaft'], [/\ba-?saft/g, 'apfelsaft'], [/\btoil?\.? ?-?pap(?:ier)?\b\.?/g, 'toilettenpapier'], [/\bwc-?papier/g, 'toilettenpapier'], [/\bkue?chent\w*/g, 'kuechentuecher'], [/\bmoz+\.? ?|\bmozar\w*|\bmozz?ar\b/g, 'mozzarella '], [/\bfrischk\. ?/g, 'frischkaese '], [/\bspueh?lm\. ?/g, 'spuelmittel '], [/\bwaschm\. ?/g, 'waschmittel '], [/\bbutt\. ?/g, 'butter '], [/\bbroe?t(?:ch)?\. ?/g, 'broetchen '], [/\bzwieb\. ?/g, 'zwiebeln '], [/\btom\. ?/g, 'tomaten '], [/\bpapr\. ?/g, 'paprika '], [/\bban\. ?/g, 'bananen '], [/\bger\. ?(?=gouda|kaes|emment|mozz)/g, 'geriebener '], [/\bspagh\w*\.?/g, 'spaghetti '], [/\bbod(?:en)?h(?:altung)?\b\.?|\bfreil(?:and)?\b\.?/g, 'eier '], [/\bspeiseq\w*|\bmagerq\w*/g, 'magerquark '], [/\bs\. ?sahne/g, 'saure sahne'], [/\bweichsp\. ?/g, 'weichspueler '], [/\bthunf\. ?/g, 'thunfisch ']];
/** Viele Kassen drucken keine Umlaute oder lassen die Punkte weg: „HAHNCHEN“, „KASE“ */
const BON_UMLAUT = [[/hahnch/g, 'haehnch'], [/kase/g, 'kaese'], [/brotchen/g, 'broetchen'], [/mohren/g, 'moehren'], [/apfel\b/g, 'aepfel'], [/(\b|raps|blumen|oliven|speise|sonnen)ol\b/g, '$1oel'], [/gemuse/g, 'gemuese'], [/nusse/g, 'nuesse'], [/musli/g, 'muesli'], [/wurstch/g, 'wuerstch'], [/suss/g, 'suess'], [/gewurz/g, 'gewuerz'], [/fruchte/g, 'fruechte'], [/kuche(?=n(?:rolle|tuch))/g, 'kueche'], [/tucher/g, 'tuecher'], [/spul/g, 'spuel'], [/mull/g, 'muell'], [/bruhe/g, 'bruehe'], [/gefluge/g, 'gefluege'], [/krauter/g, 'kraeuter'], [/knacke/g, 'knaecke'], [/raucher/g, 'raeucher'], [/kurbis/g, 'kuerbis'], [/stabchen/g, 'staebchen'], [/kornig/g, 'koernig'], [/reibekase/g, 'reibekaese']];
function wareFinden(f) { // die Ware mit dem längsten Treffer ist die genaueste, bei Gleichstand die später eingetragene („cherrytomaten“ vor „tomaten“)
  let b = '', n = 0; for (const w of Object.values(WAREN)) { if (!passt(w, f)) continue; const g = f.match(w.ja)[0].trim().length; if (g >= n) { n = g; b = w.id; } } return b;
}
function wareRaten(n) {
  const f = falten(n), kurz = BON_LANG.reduce((t, [r, e]) => t.replace(r, e), f).replace(/\s+/g, ' ').trim(), punkt = BON_UMLAUT.reduce((t, [r, e]) => t.replace(r, e), kurz), zahl = punkt.replace(/(?<=[a-z])0(?=[a-z])/g, 'o').replace(/(?<=[a-z])1(?=[a-z])/g, 'i').replace(/(?<=[a-z])3(?=[a-z])/g, 'e').replace(/(?<=[a-z])5(?=[a-z])/g, 's');
  const einf = {spaghetti: 'nudeln', penne: 'nudeln'};
  for (const t of new Set([f, kurz, punkt, zahl, zahl.replace(/[.-]/g, ' ')])) { const w = wareFinden(t); if (w) return w; }
  const g = Object.entries({butter: 'butter', milch: 'milch', toast: 'toast', eier: 'eier', sahne: 'sahne', tomaten: 'tomate', gurke: 'gurke', kartoffeln: 'kartoffel', zwiebeln: 'zwiebel', bananen: 'banane', joghurt: 'joghurt', broetchen: 'broetchen', semmeln: 'broetchen', ...einf}).find(([k, id]) => new RegExp('\\b[a-z.-]{0,8}' + k + '\\b').test(zahl) && !(WAREN[id].nein && WAREN[id].nein.test(zahl))); return g ? g[1] : '';
}
/** Packungsgröße aus dem Namen („Spaghetti 500g“), aber nur wenn sie zur Ware passt */
const bonMenge = x => { const m = mengeAus(x.n), w = WAREN[x.w]; return !w || (m.e === w.e && m.m >= w.m / 8 && m.m <= w.m * 8) ? m : {m: 0, e: ''}; };
let ocrDa = null;
function skript(u) { return new Promise((ok, nein) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => { e.remove(); nein(new Error('laden')); }; document.head.append(e); }); }
function ocrLaden() { return ocrDa || (ocrDa = Promise.all(['leser', 'kern', 'deutsch'].map(n => skript('ocr/' + n + '.js'))).catch(e => { ocrDa = null; throw e; })); }
/** Papier vor dunklem Hintergrund suchen: Ausschnitt {x, y, w, h, rand} oder null. rand(y) = linker und rechter Papierrand dieser Zeile */
function papierFinden(b) {
  const s = Math.min(1, 300 / Math.max(b.width, b.height)), w = Math.round(b.width * s), h = Math.round(b.height * s), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', {willReadFrequently: true}); x.filter = 'blur(2px)'; x.drawImage(b, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h), z = new Array(256).fill(0);
  for (let i = 0; i < g.length; i++) { g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; z[g[i]]++; }
  let sum = 0; z.forEach((n, i) => sum += n * i); let nU = 0, sU = 0, best = 0, t = 0, mU = 0, mO = 0;
  for (let i = 0; i < 256; i++) { nU += z[i]; sU += z[i] * i; const nO = g.length - nU; if (!nU || !nO) continue; const a = sU / nU, o = (sum - sU) / nO, v = nU * nO * (a - o) ** 2; if (v > best) { best = v; t = i; mU = a; mO = o; } }
  if (mO - mU < 45) return null;
  // Größte zusammenhängende helle Fläche
  const m = new Uint8Array(w * h), st = []; let gr = null;
  for (let i = 0; i < g.length; i++) { if (m[i] || g[i] <= t) continue; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; st.push(i); m[i] = 1; while (st.length) { const j = st.pop(), px = j % w, py = (j - px) / w; n++; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; for (const [k, ok] of [[j - 1, px > 0], [j + 1, px < w - 1], [j - w, py > 0], [j + w, py < h - 1]]) if (ok && !m[k] && g[k] > t) { m[k] = 1; st.push(k); } } if (!gr || n > gr.n) gr = {i, n, x0, x1, y0, y1}; }
  const bw = gr.x1 - gr.x0, bh = gr.y1 - gr.y0, fl = bw * bh / (w * h); if (fl < .08 || fl > .92 || gr.n < bw * bh * .55) return null;
  const li = new Int16Array(h).fill(-1), re = new Int16Array(h); st.push(gr.i); m[gr.i] = 2; while (st.length) { const j = st.pop(), px = j % w, py = (j - px) / w; if (li[py] < 0 || px < li[py]) li[py] = px; if (px > re[py]) re[py] = px; for (const [k, ok] of [[j - 1, px > 0], [j + 1, px < w - 1], [j - w, py > 0], [j + w, py < h - 1]]) if (ok && m[k] === 1) { m[k] = 2; st.push(k); } }
  const rand = y => { const j = Math.max(0, Math.min(h - 1, Math.round(y * s))); return li[j] < 0 ? [1, 0] : [(li[j] + 1) / s, re[j] / s]; };
  const r = 0, X = Math.max(0, gr.x0 - r) / s, Y = Math.max(0, gr.y0 - r) / s; return {x: X, y: Y, w: Math.min(b.width - X, (bw + 2 * r) / s), h: Math.min(b.height - Y, (bh + 2 * r) / s), rand};
}
/** Zuschneiden, Schatten ausgleichen, auf eine gut lesbare Größe bringen.  male(hart): mit hart wird blasse Schrift kräftiger */
async function fotoVorbereiten(datei) {
  const b = new Image(), u = URL.createObjectURL(datei);
  try { await new Promise((ok, nein) => { b.onload = ok; b.onerror = () => nein(new Error('bild')); b.src = u; }); } finally { URL.revokeObjectURL(u); }
  const a = papierFinden(b) || {x: 0, y: 0, w: b.width, h: b.height};
  const f = Math.min(2.5, 1500 / Math.min(a.w, a.h), Math.sqrt(6.5e6 / (a.w * a.h))), w = Math.round(a.w * f), h = Math.round(a.h * f), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; x.drawImage(b, a.x, a.y, a.w, a.h, 0, 0, w, h);
  const bild = x.getImageData(0, 0, w, h), d = bild.data, n = w * h, g = new Uint8ClampedArray(n); for (let i = 0; i < n; i++) g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
  // Alles neben dem Papier zählt nicht mit und wird weiß
  const L = new Int32Array(h), R = new Int32Array(h).fill(w); if (a.rand) for (let y = 0; y < h; y++) { const [p, q] = a.rand(a.y + y / f); L[y] = Math.max(0, (p - a.x) * f); R[y] = Math.min(w, (q - a.x) * f); }
  const gw = Math.max(8, Math.round(w / 50)), gh = Math.max(8, Math.round(h / 50)), hell = new Float32Array(gw * gh), z = new Uint32Array(256), v = new Float32Array(n), vz = new Uint32Array(256);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    z.fill(0); let k = 0; const xe = Math.floor((gx + 1) * w / gw), ye = Math.floor((gy + 1) * h / gh);
    for (let yy = Math.floor(gy * h / gh); yy < ye; yy += 2) for (let xx = Math.floor(gx * w / gw); xx < xe; xx += 2) if (xx >= L[yy] && xx < R[yy]) { z[g[yy * w + xx]]++; k++; }
    let r = k * .15, q = 255; while (q > 0 && (r -= z[q]) > 0) q--; hell[gy * gw + gx] = k > 60 ? Math.max(q, 40) : 0;
  }
  for (let lauf = 0, leer = 1; leer && lauf < gw + gh; lauf++) { leer = 0; const alt = hell.slice(); for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) { const i = gy * gw + gx; if (alt[i]) continue; let s = 0, k = 0; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = gx + dx, Y = gy + dy; if (X >= 0 && Y >= 0 && X < gw && Y < gh && alt[Y * gw + X]) { s += alt[Y * gw + X]; k++; } } if (k) hell[i] = s / k; else leer = 1; } }
  for (let i = 0; i < hell.length; i++) hell[i] = hell[i] || 200;
  for (let yy = 0; yy < h; yy++) {
    const fy = Math.min(gh - 1, Math.max(0, (yy + .5) * gh / h - .5)), y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ay = fy - y0;
    for (let xx = 0; xx < w; xx++) {
      const fx = Math.min(gw - 1, Math.max(0, (xx + .5) * gw / w - .5)), x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), ax = fx - x0, i = yy * w + xx;
      const hg = (hell[y0 * gw + x0] * (1 - ax) + hell[y0 * gw + x1] * ax) * (1 - ay) + (hell[y1 * gw + x0] * (1 - ax) + hell[y1 * gw + x1] * ax) * ay;
      v[i] = xx >= L[yy] && xx < R[yy] ? Math.min(1, g[i] / hg) : 1; vz[Math.floor(v[i] * 255)]++;
    }
  }
  const g2 = new Float32Array(v); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; g2[i] = (v[i] * 4 + (v[i - 1] + v[i + 1] + v[i - w] + v[i + w]) * 2 + v[i - w - 1] + v[i - w + 1] + v[i + w - 1] + v[i + w + 1]) / 16; }
  // Wie dunkel ist die Schrift? Die dunkelsten 3 % gelten als schwarz, so wird auch blasser Thermodruck kräftig.
  let r = n * .03, s = 0; while (s < 255 && (r -= vz[s]) > 0) s++; const schwarz = Math.min(.75, s / 255);
  const male = hart => { const o = hart ? schwarz : 0, e = hart ? .93 : 1.04; for (let i = 0; i < n; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = Math.max(0, Math.min(255, ((hart ? g2 : v)[i] - o) / (e - o) * 255)); d[i * 4 + 3] = 255; } x.putImageData(bild, 0, 0); return c; };
  return {male, blass: schwarz > .5};
}
/** Wie gut ist ein Leseversuch? Eine aufgehende Summe schlägt alles. */
const bonGuete = r => (r.stimmt ? 1000 : 0) + r.l.length * 2 - r.l.filter(x => x.f).length * 1.5 + r.l.filter(x => x.w).length * .5 + (r.k ? 1 : 0);
async function bonLesen(datei, stand) {
  stand(0); await ocrLaden();
  const blob = URL.createObjectURL(new Blob(['self.fetch=async()=>({ok:true,arrayBuffer:async()=>Uint8Array.from(atob("', OCR_DEUTSCH, '"),c=>c.charCodeAt(0)).buffer});\n', OCR_KERN], {type: 'text/javascript'})); let w = null, lauf = 0;
  try {
    let kaputt; const fehler = new Promise((_, n) => { kaputt = n; setTimeout(() => n(new Error('start')), 60000); }); fehler.catch(() => {});
    // Die Sprachdaten stecken im Arbeitsprogramm selbst, „fetch“ gibt dort nur sie zurück. So geht nichts ins Internet.
    w = await Promise.race([Tesseract.createWorker('deu', 1, {errorHandler: () => kaputt(new Error('start')), workerPath: blob, workerBlobURL: false, corePath: 'kern.js', cacheMethod: 'none', logger: m => { if (m.status === 'recognizing text') stand(lauf + (1 - lauf) * m.progress * .6); }}), fehler]);
    const foto = await fotoVorbereiten(datei);
    let best = null, k = ''; const ende = Date.now() + 75000;
    // Bis zu vier Versuche mit anderer Bildaufbereitung. Schluss, sobald die Summe aufgeht. 6 = ein Textblock, 4 = eine Spalte
    for (const [art, hart] of foto.blass ? [['6', 1], ['4', 1], ['6', 0], ['4', 0]] : [['6', 0], ['6', 1], ['4', 0], ['4', 1]]) {
      await w.setParameters({tessedit_pageseg_mode: art, preserve_interword_spaces: '1', user_defined_dpi: '300'});
      const {data} = await w.recognize(foto.male(hart), {rotateAuto: true}, {text: true}), r = bonZerlegen(data.text.split('\n')); lauf += (1 - lauf) * .6; k = k || r.k;
      if (!best || bonGuete(r) > bonGuete(best)) best = r; if (best.stimmt || Date.now() > ende) break;
    }
    return {...best, k: best.k || k};
  } finally { if (w) w.terminate(); URL.revokeObjectURL(blob); }
}
