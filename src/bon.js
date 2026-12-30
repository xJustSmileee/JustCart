/* ---------- Kassenbon lesen (läuft ganz auf dem Gerät, das Foto wird nirgends hochgeladen) ---------- */
const BON_LADEN = [[/markt\s?kauf/, 'markt'], [/kauf[lit]and/, 'kauf'], [/pen[nmh]{1,2}y/, 'penny'], [/\brewe\b/, 'rewe'], [/\b[li][il]d[li]\b/, 'lidl'], [/ede[kh]a|\be\s?center\b/, 'edeka'], [/\ba[li]d[il]\b/, 'aldi'], [/\bnetto\b|netto-online|netto marken/, 'netto']];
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
/** Kaufdatum vom Bon, höchstens 60 Tage alt, sonst '' */
function bonTag(zeilen, jetzt = Date.now()) {
  for (const z of zeilen) for (const m of z.matchAll(/(?<!\d)(\d\d)[.,\/ -]{1,2}(\d\d)[.,\/ -]{1,2}(20\d\d|\d\d)(?!\d)/g)) { const d = `${m[3].length < 4 ? '20' + m[3] : m[3]}-${m[2]}-${m[1]}`, t = Date.parse(d); if (t && new Date(t).toISOString().slice(0, 10) === d && t <= jetzt + 864e5 / 2 && t > jetzt - 60 * 864e5) return d; }
  return '';
}
/** Laden im Kopf des Bons suchen. „Netto“ steht auch in jeder Steuertabelle, darum zählt es nur oben oder ausgeschrieben. */
function bonLaden(zeilen) {
  const f = zeilen.map(z => z.toLowerCase().replace(/0/g, 'o').replace(/[1|!]/g, 'l'));
  for (const [i, z] of f.entries()) {
    if (/mwst|brutto|steuer/.test(z)) continue; const t = BON_LADEN.find(([r, k]) => r.test(z) && (k !== 'netto' || i < 8 || /marken|online/.test(z))); if (!t) continue;
    if (t[1] !== 'aldi') return t[1]; const a = f.join('\n'); return /a[li]d[il]\W{0,3}(?:gmbh.{0,20})?s[uü]e?d/.test(a) ? '' : 'nord';
  }
  return '';
}
const BON_TAUSCH = {0: '8963', 1: '74', 2: '7', 3: '895', 4: '19', 5: '6893', 6: '580', 7: '12', 8: '03695', 9: '08534'};
/** Zeilen eines Bons -> {k: Laden oder '', l: [{n, p, kg, w, f, s}], summe, stimmt}. p = Preis je Stück in Cent, f = wirkt verlesen, s = über die Summe berichtigt */
function bonZerlegen(zeilen) {
  const k = bonLaden(zeilen), l = []; let vor = null, name = '', rest = 0, summe = 0, sicher = false, ohne = [], allein = [];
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
      if (name) allein.pop(); name = ''; continue;
    }
    const r = bonPreis(z); if (!r) { name = /[a-zäöüß]{3}/i.test(z) && !BON_NICHT.test(z) && z.length < 45 ? z : ''; if (name) allein.push([l.length, name]); continue; }
    let n = z.slice(0, r.i).trim(), p = r.p;
    if (p <= 0 || BON_NICHT.test(n)) { if (BON_ZAEHLT.test(n) || (p < 0 && l.length)) rest += BON_MINUS.test(n) ? -Math.abs(p) : p; vor = null; name = ''; continue; }
    let mal = n.match(/\s(\d{1,3}[.,]\d{2})\s*(?:€|EUR)?\s*[x×*]\s*(\d{1,2})$/i); if (!mal) { mal = n.match(/\s(\d{1,2})\s*[x×*]\s*(\d{1,3}[.,]\d{2})$/i); if (mal && mal[1] * geld(mal[2]) !== p) mal = null; } // „6x1,5l“ ist eine Packungsgröße
    const roh = p; let kg = false, q = 1, u = r.u; // Lidl: „Milch 0,99 x 2   1,98 A“
    if (mal) { n = n.slice(0, mal.index).trim(); const [a, b] = /[.,]/.test(mal[1]) ? [mal[1], mal[2]] : [mal[2], mal[1]]; p = geld(a); q = +b; if (p * q !== roh) u = true; } else if (vor && Math.abs(vor.p * vor.q - roh) <= 1) { p = vor.p; kg = vor.kg; q = vor.q; } else if (vor) u = true; // Menge passt nicht zum Preis: dazwischen fehlt eine Zeile
    vor = null; if (!/[a-zäöüß]{3}/i.test(n) && name) { n = name; allein.pop(); } name = '';
    if (k === 'edeka' || k === 'markt') n = n.replace(/^(?:G\s?[&68G]{1,2}\s?[G6]|GG|G6|66)(?=\s)/, 'G&G'); n = n.replace(/^\d{4,}\s+/, '').replace(/^[^a-zäöüß0-9]+/i, '').replace(/[\s.,:*=-]+$/, '');
    if (!/[a-zäöüß]{3}/i.test(n)) { rest += roh; ohne.push({i: l.length, p: roh}); continue; }
    l.push({n: n.slice(0, 60), p, kg, roh, q, u});
  }
  for (const x of l) { const w = WAREN[x.w = wareRaten(x.n)], r = !w ? 0 : !x.kg ? w.r : w.e === 'g' ? w.r / w.m * 1000 : 0; x.f = !!x.u || (!!r && (x.p > r * (x.kg ? 5 : 4) || x.p < r / 5)) || x.p > 15000; }
  // Bei geknicktem Papier rutschen Preise eine Zeile weiter: Eine Ware steht ohne Preis da, weiter unten ein Preis ohne Ware. Die Summe merkt das nicht.
  const leer = x => !x.w && !/[a-zäöüß]{4}/i.test(x.n); let rutsch = false;
  for (const [i, n] of allein) {
    if (!wareRaten(n)) continue; let j = l.findIndex((x, y) => y >= i && leer(x)); const o = ohne.find(o => o.i > i && (j < 0 || o.i <= j)); if (o) { l.splice(o.i, 0, {n: '', p: o.p, roh: o.p, kg: false, q: 1}); rest -= o.p; j = o.i; }
    if (j < 0) continue; rutsch = true; const namen = [n, ...l.slice(i, j).map(x => x.n)]; if (l.slice(i, j + 1).every(x => x.q === 1)) namen.forEach((n, y) => { l[i + y].n = n; }); // zurückschieben
    for (let y = i; y <= j; y++) l[y].u = true; break;
  }
  for (const x of l) { x.w = wareRaten(x.n); if (rutsch && x.u) x.f = true; }
  const stand = () => l.reduce((s, x) => s + x.roh, rest); let stimmt = !!summe && !rutsch && stand() === summe;
  // Genau eine Ziffer verlesen? Dann verrät die Summe, welche. Nur wenn es genau eine Möglichkeit gibt.
    if (summe && !stimmt && !rutsch && l.length) {
    const fehlt = summe - stand(), wege = l.flatMap(x => { const t = String(x.roh).padStart(3, '0'); return [...t].flatMap((c, i) => [...BON_TAUSCH[c]].map(d => +(t.slice(0, i) + d + t.slice(i + 1)))).filter(v => v > 0 && v - x.roh === fehlt).map(v => ({x, v})); }), verd = wege.filter(w => w.x.f), w = verd.length === 1 ? verd[0] : sicher && !verd.length && wege.length === 1 ? wege[0] : null;
    if (w && (w.x.q === 1 || w.x.kg || Number.isInteger(w.v / w.x.q))) { w.x.roh = w.v; if (!w.x.kg) w.x.p = w.v / w.x.q; w.x.f = false; w.x.s = 1; stimmt = true; }
  }
  if (stimmt) for (const x of l) if (x.kg ? Math.abs(x.p * x.q - x.roh) <= 1 : x.p * x.q === x.roh) x.f = false;
  return {k, d: bonTag(zeilen), summe, stimmt, rutsch, fehlt: stimmt || rutsch ? 0 : summe - stand(), l: l.map(({n, p, kg, w, f, s, roh}) => ({n, p, roh, kg: !!kg, w, f, ...(s ? {s: 1} : {})}))};
}
/** Übliche Abkürzungen auf Bons (nach „falten“) */
const BON_LANG = [[/\b(?:dt|ital|span|holl|niederl|frz|franz|hkl|kl|sb)\. ?/g, ''], [/\bhae?hn?(?:ch)?\. ?-?/g, 'haehnchen'], [/\bgefl\. ?/g, 'gefluegel'], [/\bjog(?:h|hu|hur)?\. ?/g, 'joghurt '], [/\bkart\. ?/g, 'kartoffel'], [/\bschok?\. ?/g, 'schoko'], [/\b(?:vollk|vk)\. ?/g, 'vollkorn'], [/\bgem\. ?(?=hack|rind)/g, 'gemischtes '], [/\bhackfl\b\.? ?/g, 'hackfleisch '], [/\bschw\. ?/g, 'schweine'], [/\bri\. ?/g, 'rinder'], [/\berdb\. ?/g, 'erdbeer'], [/\bvollm\. ?/g, 'vollmilch'], [/\bfr\. ?/g, 'frische '], [/\blakt?\.? ?-?fr\.? ?/g, 'laktosefreie '], [/\bmin(?:eral)?\.? ?w(?:asser)?\b\.?/g, 'mineralwasser'], [/\bo-?saft/g, 'orangensaft'], [/\ba-?saft/g, 'apfelsaft'], [/\btoil?\.? ?-?pap(?:ier)?\b\.?/g, 'toilettenpapier'], [/\bwc-?papier/g, 'toilettenpapier'], [/\bkue?chent\w*/g, 'kuechentuecher'], [/\bmoz+\.? ?|\bmozar\w*|\bmozz?ar\b/g, 'mozzarella '], [/\bfrischk\. ?/g, 'frischkaese '], [/\bspueh?lm\. ?/g, 'spuelmittel '], [/\bwaschm\. ?/g, 'waschmittel '], [/\bbutt\. ?/g, 'butter '], [/\bbroe?t(?:ch)?\. ?/g, 'broetchen '], [/\bzwieb\. ?/g, 'zwiebeln '], [/\btom\. ?/g, 'tomaten '], [/\bpapr\. ?/g, 'paprika '], [/\bban\. ?/g, 'bananen '], [/\bger\. ?(?=gouda|kaes|emment|mozz)/g, 'geriebener '], [/\bspagh\w*\.?/g, 'spaghetti '], [/\bbod(?:en)?h(?:altung)?\b\.?|\bfreil(?:and)?\b\.?/g, 'eier '], [/\bspeiseq\w*|\bmagerq\w*/g, 'magerquark '], [/\bs\. ?sahne/g, 'saure sahne'], [/\bweichsp\. ?/g, 'weichspueler '], [/\bthunf\. ?/g, 'thunfisch ']];
/** Viele Kassen drucken keine Umlaute oder lassen die Punkte weg: „HAHNCHEN“, „KASE“ */
const BON_UMLAUT = [[/hahnch/g, 'haehnch'], [/kase/g, 'kaese'], [/brotchen/g, 'broetchen'], [/mohren/g, 'moehren'], [/apfel\b/g, 'aepfel'], [/(\b|raps|blumen|oliven|speise|sonnen)ol\b/g, '$1oel'], [/gemuse/g, 'gemuese'], [/nusse/g, 'nuesse'], [/musli/g, 'muesli'], [/wurstch/g, 'wuerstch'], [/suss/g, 'suess'], [/gewurz/g, 'gewuerz'], [/fruchte/g, 'fruechte'], [/kuche(?=n(?:rolle|tuch))/g, 'kueche'], [/tucher/g, 'tuecher'], [/spul/g, 'spuel'], [/mull/g, 'muell'], [/bruhe/g, 'bruehe'], [/gefluge/g, 'gefluege'], [/krauter/g, 'kraeuter'], [/knacke/g, 'knaecke'], [/raucher/g, 'raeucher'], [/kurbis/g, 'kuerbis'], [/stabchen/g, 'staebchen'], [/kornig/g, 'koernig'], [/reibekase/g, 'reibekaese']];
function wareFinden(f) { // die Ware mit dem längsten Treffer ist die genaueste, bei Gleichstand die später eingetragene („cherrytomaten“ vor „tomaten“)
  let b = '', n = 0; for (const w of Object.values(WAREN)) { if (!passt(w, f)) continue; const g = (f.match(w.ja) || [f])[0].trim().length; if (g >= n) { n = g; b = w.id; } } return b;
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
function papierFinden(b, schatten) {
  const s = Math.min(1, 300 / Math.max(b.width, b.height)), w = Math.round(b.width * s), h = Math.round(b.height * s), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', {willReadFrequently: true}); x.filter = 'blur(2px)'; x.drawImage(b, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h), z = new Array(256).fill(0);
  for (let i = 0; i < g.length; i++) { g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; z[g[i]]++; }
  let sum = 0; z.forEach((n, i) => sum += n * i); let nU = 0, sU = 0, best = 0, t = 0, mU = 0, mO = 0;
  for (let i = 0; i < 256; i++) { nU += z[i]; sU += z[i] * i; const nO = g.length - nU; if (!nU || !nO) continue; const a = sU / nU, o = (sum - sU) / nO, v = nU * nO * (a - o) ** 2; if (v > best) { best = v; t = i; mU = a; mO = o; } }
  if (mO - mU < 45) return null;
  if (schatten) { // Liegt ein Teil des Papiers im Schatten, trennt eine zweite Schwelle ihn vom Tisch
    let n = 0, su = 0, a = 0, sa = 0, be = 0, t2 = 0, d1 = 0, d2 = 1; for (let i = 0; i <= t; i++) { n += z[i]; su += z[i] * i; }
    for (let i = 0; i < t; i++) { a += z[i]; sa += z[i] * i; const o = n - a; if (!a || !o) continue; const x1 = sa / a, x2 = (su - sa) / o, q = a * o * (x1 - x2) ** 2; if (q > be) { be = q; t2 = i; d1 = x1; d2 = x2; } }
    if (d2 < d1 * 1.5) return null; t = t2;
  }
  // Größte zusammenhängende helle Fläche
  const m = new Uint8Array(w * h), st = []; let gr = null;
  for (let i = 0; i < g.length; i++) { if (m[i] || g[i] <= t) continue; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; st.push(i); m[i] = 1; while (st.length) { const j = st.pop(), px = j % w, py = (j - px) / w; n++; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; for (const [k, ok] of [[j - 1, px > 0], [j + 1, px < w - 1], [j - w, py > 0], [j + w, py < h - 1]]) if (ok && !m[k] && g[k] > t) { m[k] = 1; st.push(k); } } if (!gr || n > gr.n) gr = {i, n, x0, x1, y0, y1}; }
  const bw = gr.x1 - gr.x0, bh = gr.y1 - gr.y0, fl = bw * bh / (w * h); if (fl < .08 || fl > .92 || gr.n < bw * bh * .55) return null;
  const li = new Int16Array(h).fill(-1), re = new Int16Array(h); st.push(gr.i); m[gr.i] = 2; while (st.length) { const j = st.pop(), px = j % w, py = (j - px) / w; if (li[py] < 0 || px < li[py]) li[py] = px; if (px > re[py]) re[py] = px; for (const [k, ok] of [[j - 1, px > 0], [j + 1, px < w - 1], [j - w, py > 0], [j + w, py < h - 1]]) if (ok && m[k] === 1) { m[k] = 2; st.push(k); } }
  const rand = y => { const j = Math.max(0, Math.min(h - 1, Math.round(y * s))); return li[j] < 0 ? [1, 0] : [(li[j] + 1) / s, re[j] / s]; };
  const r = 0, X = Math.max(0, gr.x0 - r) / s, Y = Math.max(0, gr.y0 - r) / s; return {x: X, y: Y, w: Math.min(b.width - X, (bw + 2 * r) / s), h: Math.min(b.height - Y, (bh + 2 * r) / s), rand};
}
/** Gewellte Bons gerade ziehen: Streifen für Streifen messen, wie weit die Zeilen nach oben oder unten rutschen. Ändert v, gibt die größte Verschiebung zurück */
function glaetten(v, w, h) {
  const S = 40, sb = w / S, bh = Math.min(h, Math.round(w * .5)), nb = Math.max(1, Math.round(h / bh * 1.5)), zeile = Math.max(6, Math.round(w / 90)), felder = [];
  for (let b = 0; b < nb; b++) {
    const y0 = nb < 2 ? 0 : Math.round(b * (h - bh) / (nb - 1)), pr = [], tinte = [];
    for (let s = 0; s < S; s++) {
      const p = new Float32Array(bh), xa = Math.floor(s * sb), xe = Math.floor((s + 1) * sb); let t = 0;
      for (let y = 0; y < bh; y++) { let k = 0; const o = (y0 + y) * w; for (let x = xa; x < xe; x += 2) { const q = v[o + x]; if (q < .75) k += 1 - q; } p[y] = Math.min(k, sb * .25); t += p[y]; }
      const g = new Float32Array(bh); for (let y = 2; y < bh - 2; y++) g[y] = (p[y - 2] + 2 * p[y - 1] + 3 * p[y] + 2 * p[y + 1] + p[y + 2]) / 9; pr.push(g); tinte.push(t);
    }
    const viel = [...tinte].sort((a, b) => b - a)[Math.floor(S / 4)] || 1, start = tinte.reduce((m, t, i) => Math.abs(i - S * .3) < S * .2 && t > tinte[m] ? i : m, Math.round(S * .3)), v0 = new Float32Array(S);
    for (const r of [1, -1]) {
      const ref = Float32Array.from(pr[start]); let d = 0, steig = 0;
      for (let s = start + r; s >= 0 && s < S; s += r) {
        const soll = d + steig; if (tinte[s] < viel * .12) { d = soll; steig *= .97; v0[s] = d; continue; }
        let best = -1, bd = soll; for (let e = -zeile; e <= zeile; e++) { const q = Math.round(soll) + e; let k = 0; for (let y = Math.max(0, -q); y < bh && y + q < bh; y++) k += ref[y] * pr[s][y + q]; k *= 1 - Math.abs(e) / zeile * .25; if (k > best) { best = k; bd = q; } }
        steig = steig * .5 + (bd - d) * .5; d = bd; v0[s] = d; const q = Math.round(d); for (let y = 0; y < bh; y++) ref[y] = ref[y] * .8 + (y + q >= 0 && y + q < bh ? pr[s][y + q] : 0);
      }
    }
    // Lohnt es sich? Gerade Zeilen geben ein schärferes Zeilenmuster.
    const schaerfe = f => { const z = new Float32Array(bh); for (let s = 0; s < S; s++) { const q = f ? Math.round(v0[s]) : 0; for (let y = 0; y < bh; y++) if (y + q >= 0 && y + q < bh) z[y] += pr[s][y + q]; } let k = 0; for (const a of z) k += a * a; return k; };
    if (schaerfe(1) < schaerfe(0) * 1.08) v0.fill(0);
    felder.push({m: y0 + bh / 2, d: v0.map((_, i) => (v0[Math.max(0, i - 1)] + v0[i] * 2 + v0[Math.min(S - 1, i + 1)]) / 4)});
  }
  const max = Math.max(...felder.flatMap(f => [...f.d].map(Math.abs))); if (max < 3) return 0;
  const alt = Float32Array.from(v);
  for (let y = 0, j = 0; y < h; y++) {
    while (j < nb - 2 && y > felder[j + 1].m) j++; const A = felder[j], B = felder[Math.min(nb - 1, j + 1)], t = A === B ? 0 : Math.min(1, Math.max(0, (y - A.m) / (B.m - A.m)));
    for (let x = 0; x < w; x++) {
      const f = Math.min(S - 1, Math.max(0, x / sb - .5)), i = Math.floor(f), k = Math.min(S - 1, i + 1), u = f - i, d = (A.d[i] * (1 - u) + A.d[k] * u) * (1 - t) + (B.d[i] * (1 - u) + B.d[k] * u) * t, q = y + d, a = Math.floor(q), c = q - a;
      v[y * w + x] = a < 0 || a + 1 >= h ? 1 : alt[a * w + x] * (1 - c) + alt[(a + 1) * w + x] * c;
    }
  }
  return max;
}
/** Zuschneiden, Schatten ausgleichen, auf eine gut lesbare Größe bringen.  male(hart): mit hart wird blasse Schrift kräftiger */
async function fotoVorbereiten(datei, ganz) {
  const b = new Image(), u = URL.createObjectURL(datei);
  try { await new Promise((ok, nein) => { b.onload = ok; b.onerror = () => nein(new Error('bild')); b.src = u; }); } finally { URL.revokeObjectURL(u); }
  const pa = papierFinden(b, ganz), a = pa || {x: 0, y: 0, w: b.width, h: b.height};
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
  const wellig = glaetten(v, w, h);
  const g2 = new Float32Array(v); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; g2[i] = (v[i] * 4 + (v[i - 1] + v[i + 1] + v[i - w] + v[i + w]) * 2 + v[i - w - 1] + v[i - w + 1] + v[i + w - 1] + v[i + w + 1]) / 16; }
  // Wie dunkel ist die Schrift? Die dunkelsten 3 % gelten als schwarz, so wird auch blasser Thermodruck kräftig.
  let r = n * .03, s = 0; while (s < 255 && (r -= vz[s]) > 0) s++; const schwarz = Math.min(.75, s / 255);
  const male = hart => { const o = hart ? schwarz : 0, e = hart ? .93 : 1.04; for (let i = 0; i < n; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = Math.max(0, Math.min(255, ((hart ? g2 : v)[i] - o) / (e - o) * 255)); d[i * 4 + 3] = 255; } x.putImageData(bild, 0, 0); return c; };
  return {male, blass: schwarz > .5, wellig, schnitt: !!pa};
}
/** Geht die Summe nicht auf, hilft vielleicht ein anderer Leseversuch: Preise dort übernehmen, wenn genau ein Tausch die Summe trifft */
function bonMischen(best, alle) {
  const kurz = n => falten(n).replace(/[^a-z0-9]/g, '').slice(0, 7), fehlt = best.fehlt, tausch = new Map(); if (!best.summe || !fehlt) return best;
  for (const r of alle) if (r !== best) for (const y of r.l) { const x = best.l.filter(x => kurz(x.n) === kurz(y.n)); if (x.length === 1 && x[0].roh !== y.roh) tausch.set(best.l.indexOf(x[0]) + '|' + y.roh, {i: best.l.indexOf(x[0]), y}); }
  const t = [...tausch.values()].slice(0, 30), d = a => a.y.roh - best.l[a.i].roh, wege = t.filter(a => d(a) === fehlt).map(a => [a]);
  if (!wege.length) t.forEach((a, i) => t.slice(i + 1).forEach(b => { if (a.i !== b.i && d(a) + d(b) === fehlt) wege.push([a, b]); }));
  if (wege.length !== 1) return best; const l = best.l.slice(); for (const {i, y} of wege[0]) l[i] = {...y, n: l[i].n, w: l[i].w || y.w, f: false, s: 1}; return {...best, l, stimmt: true, fehlt: 0};
}
/** Wie gut ist ein Leseversuch? Eine aufgehende Summe schlägt alles, aber nur wenn auch der Kopf des Bons lesbar war. */
const bonGuete = r => (r.stimmt ? r.k && r.l.length > 1 ? 1000 : 6 : 0) + r.l.length * 2 - r.l.filter(x => x.f).length * 1.5 + r.l.filter(x => x.w).length * .5 + (r.k ? 1 : 0);
/** Kopf des Bons ohne Schattenausgleich, auch als Negativ: Der Ausgleich macht farbige Logos (gelb auf rot) unsichtbar */
async function kopfBilder(datei) {
  const b = new Image(), u = URL.createObjectURL(datei); try { await new Promise((ok, nein) => { b.onload = ok; b.onerror = () => nein(new Error('bild')); b.src = u; }); } finally { URL.revokeObjectURL(u); }
  const hoch = Math.min(b.height, Math.max(b.width * 1.1, b.height * .25));
  // Farbige Flächen einzeln: Was sich von der häufigsten Farbe der Fläche abhebt, ist die Schrift
  const W = 1000, F = W / b.width, H = Math.round(hoch * F), C = document.createElement('canvas'); C.width = W; C.height = H; const X = C.getContext('2d', {willReadFrequently: true}); X.drawImage(b, 0, 0, b.width, hoch, 0, 0, W, H);
  const D = X.getImageData(0, 0, W, H).data, bunt = i => Math.max(D[i], D[i + 1], D[i + 2]) - Math.min(D[i], D[i + 1], D[i + 2]) > 90, band = []; let auf = null;
  for (let y = 0; y <= H; y++) { let n = 0, l = W, r = 0; if (y < H) for (let x = 0; x < W; x += 2) if (bunt((y * W + x) * 4)) { n++; if (x < l) l = x; if (x > r) r = x; } if (n > W * .03) { auf ||= {y, l, r, n: 0}; auf.l = Math.min(auf.l, l); auf.r = Math.max(auf.r, r); auf.n += n; auf.e = y; } else if (auf) { if (auf.e - auf.y > 25) band.push(auf); auf = null; } }
  const flaechen = band.sort((a, b) => b.n - a.n).slice(0, 3).map(a => () => {
    const w = a.r - a.l + 1, h = a.e - a.y + 1, z = new Map(); for (let y = a.y; y <= a.e; y += 3) for (let x = a.l; x <= a.r; x += 3) { const i = (y * W + x) * 4, k = (D[i] >> 4) << 8 | (D[i + 1] >> 4) << 4 | D[i + 2] >> 4; z.set(k, (z.get(k) || 0) + 1); }
    const k = [...z].sort((a, b) => b[1] - a[1])[0][0], G = [(k >> 8) * 16 + 8, (k >> 4 & 15) * 16 + 8, (k & 15) * 16 + 8], c = document.createElement('canvas'), R = 30; c.width = w + 2 * R; c.height = h + 2 * R; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    const g = x.createImageData(w, h); for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const i = ((a.y + y) * W + a.l + q) * 4, j = (y * w + q) * 4, d = Math.hypot(D[i] - G[0], D[i + 1] - G[1], D[i + 2] - G[2]); g.data[j] = g.data[j + 1] = g.data[j + 2] = Math.max(0, 255 - Math.max(0, d - 40) * 2.5); g.data[j + 3] = 255; } x.putImageData(g, R, R); return c;
  });
  return flaechen.concat([[1000, 1], [1000, 0]].map(([w, neg]) => () => {
    const f = w / b.width, h = Math.round(hoch * f), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, b.width, hoch, 0, 0, w, h);
    const g = x.getImageData(0, 0, w, h), d = g.data; for (let i = 0; i < d.length; i += 4) { const q = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; d[i] = d[i + 1] = d[i + 2] = neg ? 255 - q : q; } x.putImageData(g, 0, 0); return c;
  }));
}
async function bonLesen(datei, stand) {
  stand(0); await ocrLaden();
  const blob = URL.createObjectURL(new Blob(['self.fetch=async()=>({ok:true,arrayBuffer:async()=>Uint8Array.from(atob("', OCR_DEUTSCH, '"),c=>c.charCodeAt(0)).buffer});\n', OCR_KERN], {type: 'text/javascript'})); let w = null, lauf = 0;
  try {
    let kaputt; const fehler = new Promise((_, n) => { kaputt = n; setTimeout(() => n(new Error('start')), 60000); }); fehler.catch(() => {});
    // Die Sprachdaten stecken im Arbeitsprogramm selbst, „fetch“ gibt dort nur sie zurück. So geht nichts ins Internet.
    w = await Promise.race([Tesseract.createWorker('deu', 1, {errorHandler: () => kaputt(new Error('start')), workerPath: blob, workerBlobURL: false, corePath: 'kern.js', cacheMethod: 'none', logger: m => { if (m.status === 'recognizing text') stand(lauf + (1 - lauf) * m.progress * .6); }}), fehler]);
    const foto = await fotoVorbereiten(datei); let voll = null;
    let gelesen = null; const kopf = () => gelesen ||= (async () => {
      for (const bild of await kopfBilder(datei)) { await w.setParameters({tessedit_pageseg_mode: '11'}); const {data} = await w.recognize(bild(), {}, {text: true}), z = data.text.split('\n').filter(z => z.trim()); const t = bonLaden(z.slice(0, 12)); if (t) return t; } return '';
    })();
    let best = null, k = ''; const ende = Date.now() + 75000, alle = [];
    // Mehrere Versuche mit anderer Bildaufbereitung. Schluss, sobald Summe und Laden erkannt sind. 6 = ein Textblock, 4 = eine Spalte
    const wege = foto.blass ? [['6', 1], ['4', 1], ['6', 0], ['4', 0]] : [['6', 0], ['6', 1], ['4', 0], ['4', 1]];
    if (foto.schnitt) wege.splice(2, 0, ['6', 0, 1], ['4', 1, 1]); // ohne Zuschneiden: Im Schatten sieht das Papier aus wie der Tisch
    for (const [art, hart, ganz] of wege) {
      if (ganz && !voll) voll = await fotoVorbereiten(datei, true);
      await w.setParameters({tessedit_pageseg_mode: art, preserve_interword_spaces: '1', user_defined_dpi: '300'});
      const {data} = await w.recognize((ganz ? voll : foto).male(hart), {rotateAuto: true}, {text: true}), r = bonZerlegen(data.text.split('\n')); lauf += (1 - lauf) * .6; k = k || r.k; alle.push(r);
      if (!best || bonGuete(r) > bonGuete(best)) best = r; if ((best.stimmt && best.k && best.l.length > 1) || Date.now() > ende) break;
      if (r.stimmt && r.l.length > 1 && !k && (k = await kopf())) { best = r; break; } // Artikel sicher, nur das Logo fehlte
    }
    if (!best.stimmt) best = bonMischen(best, alle);
    k = best.k || k;
    if (!k) k = await kopf();
    return {...best, k, d: best.d || (alle.find(r => r.d) || {}).d || ''};
  } finally { if (w) w.terminate(); URL.revokeObjectURL(blob); }
}
