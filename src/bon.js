/* ---------- Kassenbon lesen (läuft ganz auf dem Gerät, das Foto wird nirgends hochgeladen) ---------- */
const BON_LADEN = [[/kaufland/i, 'kauf'], [/marktkauf/i, 'markt'], [/netto/i, 'netto'], [/penny/i, 'penny'], [/\blidl\b/i, 'lidl'], [/e\s?center|edeka/i, 'edeka'], [/aldi\s*s[uü]d|aldi\s*gmbh.*s[uü]d/i, 'sued'], [/aldi\s*nord/i, 'nord'], [/\baldi\b/i, 'aldi']];
const BON_ENDE = /^\W*(?:summe|gesamt|total|zu zahlen|betrag|zwischensumme|endsumme|sum\b|bar\b|karte|ec-|girocard|kartenzahlung|gegeben|r[uü]ckgeld|mwst|steuer)/i;
const BON_NICHT = /pfand|leergut|rabatt|coupon|gutschein|nachlass|preisvorteil|lidl plus|payback|ersparnis|storno|treuepunkt|tragetasche|^\W*(?:eur|€|tel|ust|datum|bon|kasse|filiale|str\.)\b/i;
const BON_PREIS = /(-?\s?\d{1,3}\s?[.,]\s?\d{2})\s*(?:€|EUR)?\s*(?:[A-Ea-e12]|AW|BW|4|8)?\s*\*?\s*$/;
/** Zeilen eines Bons -> {k: Laden oder '', l: [{n, p}]}, p = Preis je Stück in Cent */
function bonZerlegen(zeilen) {
  const alles = zeilen.join('\n'), k = (BON_LADEN.find(([r]) => r.test(alles)) || [])[1] || '', l = []; let vor = null;
  const geld = s => Math.round(parseFloat(s.replace(/\s/g, '').replace(',', '.')) * 100);
  for (let z of zeilen) {
    z = z.replace(/[|_~»«]/g, ' ').replace(/\s+/g, ' ').trim(); if (!z) continue;
    if (BON_ENDE.test(z) && l.length) { if (/zwischensumme/i.test(z)) continue; break; }
    // „2 x 0,99“ / „3 Stk x 1,29“ / „0,532 kg x 1,99 EUR/kg“ als eigene Zeile
    const m = z.match(/^(\d{1,2}(?:[.,]\d{1,3})?)\s*(kg|stk\.?|st\.?|stück)?\s*[x×*]\s*(\d{1,3}\s?[.,]\s?\d{2})(?!\d)/i);
    if (m) {
      const nach = z.slice(m[0].length).replace(/^\s*(?:€|eur)?(?:\/\s?kg)?\s*/i, ''), r = nach.match(/^([^\d].*?[a-zäöüß]{2}.*?)\s+(-?\d{1,3}\s?[.,]\s?\d{2})/i), s = {p: geld(m[3]), kg: /kg/i.test(z)};
      if (r) l.push({n: r[1].trim(), ...s}); // Menge und Name in einer Zeile
      else if (l.length && (/^\W*$/.test(nach) || BON_PREIS.test(nach)) && l[l.length - 1].roh === Math.round(parseFloat(m[1].replace(',', '.')) * s.p)) Object.assign(l[l.length - 1], s);
      else vor = s;
      continue;
    }
    const r = z.match(BON_PREIS); if (!r) continue;
    let n = z.slice(0, r.index).trim(), p = geld(r[1]); if (p <= 0 || BON_NICHT.test(n)) { vor = null; continue; }
    const mal = n.match(/\s(\d{1,3}[.,]\d{2})\s*(?:€|EUR)?\s*[x×*]\s*(\d{1,2})$/i), roh = p; let kg = false; // Lidl: „Milch 0,99 x 2   1,98 A“
    if (mal) { n = n.slice(0, mal.index).trim(); p = geld(mal[1]); } else if (vor) { p = vor.p; kg = vor.kg; }
    vor = null; n = n.replace(/^\d{4,}\s+/, '').replace(/[\s.,:*-]+$/, '');
    if (!/[a-zäöüß]{3}/i.test(n)) continue;
    l.push({n: n.slice(0, 60), p, kg, roh});
  }
  return {k, l: l.map(({n, p, kg}) => { const w = wareRaten(n), r = w && !kg ? WAREN[w].r : 0; return {n, p, kg: !!kg, w, f: !!r && (p > r * 4 || p < r / 5)}; })}; // f = Preis wirkt verlesen (0,79 -> 9,79)
}
const BON_KURZ = [[/\bh-?\s?milch|\bmilch\b|vollm\b|fr\.? ?milch|weidemilch/i, 'milch'], [/butter\b/i, 'butter'], [/\beier\b|bodenh|freiland/i, 'eier'], [/toast/i, 'toast'], [/hackfl/i, 'hack'], [/toil|wc-?papier/i, 'klopapier'], [/mineralw|\bminw/i, 'wasser'], [/h[aä]hnch?.*(?:brust|filet)/i, 'haehnchen'], [/kartof/i, 'kartoffel'], [/speiseq|magerq/i, 'quark'], [/s\.?sahne|schmand/i, 'schmand'], [/sahne/i, 'sahne'], [/moz?zar/i, 'mozzarella'], [/bananen?\b/i, 'banane'], [/tomat/i, 'tomate'], [/gurke/i, 'gurke'], [/zwiebel/i, 'zwiebel'], [/spagh|penne|fusilli|nudeln/i, 'nudeln']];
function wareRaten(n) {
  const f = falten(n), w = Object.values(WAREN).find(w => w.ja.test(f) && !(w.nein && w.nein.test(f)) && !(w.g === 'og' && OG_NEIN.test(f))); if (w) return w.id;
  const g = BON_KURZ.find(([r, id]) => r.test(n) && !(WAREN[id].nein && WAREN[id].nein.test(f))); return g ? g[1] : '';
}
let ocrDa = null;
function skript(u) { return new Promise((ok, nein) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => { e.remove(); nein(new Error('laden')); }; document.head.append(e); }); }
function ocrLaden() { return ocrDa || (ocrDa = Promise.all(['leser', 'kern', 'deutsch'].map(n => skript('ocr/' + n + '.js'))).catch(e => { ocrDa = null; throw e; })); }
/** Schatten ausgleichen und auf eine gut lesbare Größe bringen */
async function fotoVorbereiten(datei) {
  const b = new Image(), u = URL.createObjectURL(datei);
  try { await new Promise((ok, nein) => { b.onload = ok; b.onerror = () => nein(new Error('bild')); b.src = u; }); } finally { URL.revokeObjectURL(u); }
  const f = Math.min(2, 2800 / Math.max(b.width, b.height)), w = Math.round(b.width * f), h = Math.round(b.height * f), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, w, h);
  const bild = x.getImageData(0, 0, w, h), d = bild.data, n = w * h, g = new Uint8ClampedArray(n); for (let i = 0; i < n; i++) g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
  const gw = Math.max(8, Math.round(w / 50)), gh = Math.max(8, Math.round(h / 50)), hell = new Float32Array(gw * gh), z = new Uint32Array(256);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    z.fill(0); let k = 0; const xe = Math.floor((gx + 1) * w / gw), ye = Math.floor((gy + 1) * h / gh);
    for (let yy = Math.floor(gy * h / gh); yy < ye; yy += 2) for (let xx = Math.floor(gx * w / gw); xx < xe; xx += 2) { z[g[yy * w + xx]]++; k++; }
    let r = k * .15, v = 255; while (v > 0 && (r -= z[v]) > 0) v--; hell[gy * gw + gx] = Math.max(v, 40);
  }
  for (let yy = 0; yy < h; yy++) {
    const fy = Math.min(gh - 1, Math.max(0, (yy + .5) * gh / h - .5)), y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ay = fy - y0;
    for (let xx = 0; xx < w; xx++) {
      const fx = Math.min(gw - 1, Math.max(0, (xx + .5) * gw / w - .5)), x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), ax = fx - x0, i = yy * w + xx;
      const hg = (hell[y0 * gw + x0] * (1 - ax) + hell[y0 * gw + x1] * ax) * (1 - ay) + (hell[y1 * gw + x0] * (1 - ax) + hell[y1 * gw + x1] * ax) * ay;
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = Math.min(255, g[i] * 245 / hg); d[i * 4 + 3] = 255;
    }
  }
  x.putImageData(bild, 0, 0); return c;
}
async function bonLesen(datei, stand) {
  stand(0); await ocrLaden();
  const blob = URL.createObjectURL(new Blob(['self.fetch=async()=>({ok:true,arrayBuffer:async()=>Uint8Array.from(atob("', OCR_DEUTSCH, '"),c=>c.charCodeAt(0)).buffer});\n', OCR_KERN], {type: 'text/javascript'})); let w = null;
  try {
    let kaputt; const fehler = new Promise((_, n) => { kaputt = n; setTimeout(() => n(new Error('start')), 60000); }); fehler.catch(() => {});
    // Die Sprachdaten stecken im Arbeitsprogramm selbst, „fetch“ gibt dort nur sie zurück. So geht nichts ins Internet.
    w = await Promise.race([Tesseract.createWorker('deu', 1, {errorHandler: () => kaputt(new Error('start')), workerPath: blob, workerBlobURL: false, corePath: 'kern.js', cacheMethod: 'none', logger: m => { if (m.status === 'recognizing text') stand(m.progress); }}), fehler]);
    const c = await fotoVorbereiten(datei);
    let best = null;
    for (const art of ['6', '4']) { // 6 = ein Textblock, 4 = eine Spalte: der bessere Versuch zählt
      await w.setParameters({tessedit_pageseg_mode: art, preserve_interword_spaces: '1'});
      const {data} = await w.recognize(c, {rotateAuto: true}, {text: true}), r = bonZerlegen(data.text.split('\n'));
      if (!best || r.l.length > best.l.length) best = {...r, k: r.k || (best && best.k) || ''}; if (best.l.length >= 3 && best.k) break;
    }
    return best;
  } finally { if (w) w.terminate(); URL.revokeObjectURL(blob); }
}
