/* ---------- Preisvergleich ---------- */
let P = [];            // alle geladenen Preise
let VORBEI = [];       // abgelaufene Angebote aus alten Prospekten, zählen nie in der Rechnung
const merk = new Map(); // Artikel -> passende Preise
/** Zeigt die Webseite nur den Preis mit App oder Karte, steht der Preis ohne App oft im Prospekt. Marke, Größe, Zeitraum und Preisspanne müssen passen. */
function ohneApp(web, prospekt) {
  const w = x => falten(x.b + ' ' + x.n).split(/[\s,-]+/).filter(Boolean), nah = (a, b) => { const p = w(a), q = w(b); return p.filter(x => q.includes(x)).length / Math.max(p.length, q.length); }, preis = new Map();
  const offen = web.filter(x => x.a && !x.p && x.x);
  for (const x of offen) {
    const c = prospekt.filter(y => y.k === x.k && w(y)[0] === w(x)[0] && y.e === x.e && x.m && y.m && Math.max(x.m / y.m, y.m / x.m) <= 1.2 && y.p > x.x && y.p <= x.x * 1.4 && (!x.t || y.v <= x.t) && (!x.v || y.t >= x.v)).map(y => [nah(x, y) + (y.m === x.m ? .2 : 0), y]).filter(([s]) => s >= .5).sort((a, b) => b[0] - a[0])[0];
    if (c) preis.set(x, c[1].p);
  }
  // „Fruchtsecco oder Sekt“ steht im Prospekt zusammen: gleiche Marke, ähnliche Größe und gleicher App-Preis heißt gleicher Preis ohne App
  for (const x of offen) if (!preis.has(x) && x.b) { const g = [...new Set(offen.filter(y => preis.has(y) && y.k === x.k && y.b === x.b && y.e === x.e && Math.max(x.m / y.m, y.m / x.m) <= 1.4 && y.x === x.x && y.t === x.t).map(y => preis.get(y)))]; if (g.length === 1) preis.set(x, g[0]); }
  return preis;
}
/** Neue Preise übernehmen. quellen = {name: {z, l}} */
/** Gibt es nur in kleinen Tütchen: „5000 g Backpulver“ ist ein Lesefehler, die Menge gilt dann als unbekannt */
const KLEINES = /\b(?:backpulver|trocken(?:back)?hefe|vanille-?zucker|vanillinzucker|sahnesteif|puddingpulver)\b/;
function preiseSetzen(quellen) {
  P = []; VORBEI = []; merk.clear(); const alle = Object.values(quellen).flatMap(q => q.l), dazu = ohneApp(alle, alle.filter(x => x.y));
  for (let x of alle) { if (x.y || !LAEDEN[x.k]) continue; if (dazu.has(x)) x = {...x, p: dazu.get(x)}; x.f = falten(x.b + ' ' + x.n); if (x.m > 1000 && x.e === 'g' && KLEINES.test(x.f)) x = {...x, m: 0, e: ''}; Object.defineProperty(x, 'h', {value: falten(x.n), configurable: true}); if (x.z) { VORBEI.push(x); continue; } P.push(x); }
  P = neueste(P);
}
/** Derselbe Artikel in derselben Größe steht mit Datum mehrfach da (Prospekt, Kassenbon, gemeldet): der neueste Preis zählt. Angebote bleiben, sie gelten nur kurz. */
function neueste(l) {
  const key = x => !x.a && x.d && x.m && x.p ? [x.k, x.f.replace(/[^a-z0-9]/g, ''), x.m, x.e].join('|') : '', m = new Map();
  for (const x of l) { const s = key(x); if (s && (!m.has(s) || x.d > m.get(s))) m.set(s, x.d); }
  return l.filter(x => { const s = key(x); return !s || x.d === m.get(s); });
}
const woerter = t => falten(t).split(/[\s,-]+/).filter(w => w.length > 1).map(w => w.length > 5 ? w.replace(/(en|er|n|s|e)$/, '') : w);
const gleichE = (a, b) => a === b || (a !== 'st' && b !== 'st' && !!a && !!b); // 1 g und 1 ml sind hier nah genug beieinander
const TEIL = /^([a-z]{3,}?)-?(brot|broetchen|toast|milch|drink|kaese|joghurt|quark|pudding|riegel|saft|schorle|butter|wurst|schinken|salat|suppe|eintopf|sauce|sosse|pizza|tee|papier|nudeln?|pasta|schokolade|creme|chips|keks|muesli|flocken|bohnen?|mehl|zucker|oel|essig|pulver|shampoo|seife|reiniger|filet|steak|schnitzel|burger|kuchen|eis|wein|bier|wasser|gemuese|beeren?)$/;
const GLEICH = [['eiweiss', 'protein'], ['milch', 'drink'], ['sauce', 'sosse'], ['nudel', 'nudeln', 'pasta'], ['koerner', 'saaten', 'mehrkorn'], ['brokkoli', 'broccoli'], ['karott', 'moehre'], ['vegetarisch', 'vegan'], ['creme', 'mus'], ['joghurt', 'jogurt', 'ghurt'], ['tk', 'tiefkuehl'], ['laktosefrei', 'lactosefrei', 'minus l'], ['ohne zucker', 'zuckerfrei', 'zero']];
const BEIWERK = /\b\d[\d.,]*\s?-?(?:kg|g|ml|l|st|stueck|er)?\b|\b(?:bio|xxl|xl|natur|classic|original|gemahlen|gerebelt|getrocknet|entsteint|geschrotet|geroestet|gesalzen|ungesalzen|und|mit stein|frisch|frische|tiefgefroren|packung|beutel|mild)\b/g;
/** Textsuche: ganze Wörter zuerst („milka“ soll nicht „Milkana“ finden), sonst auch Wortteile */
function textSuche(t, l) {
  const q = woerter(t); if (!q.length) return []; const r = q.map(w => new RegExp('(?<![a-z0-9])' + w.replace(/[.+]/g, '\\$&') + '(en|er|n|s|e)?(?![a-z0-9])')), g = l.filter(x => r.every(r => r.test(x.f)));
  // Heißt ein Produkt genau so („Zimt“, „Bio-Zimt 40 g“), zählen nur solche und nicht etwa „Milchreis Zimt“
  const genau = g.filter(x => x.h && woerter(x.h.replace(BEIWERK, ' ')).every(w => q.includes(w))); if (genau.length) return genau;
  if (g.length) return g; const h = l.filter(x => q.every(w => x.f.includes(w))); if (h.length) return h;
  // Letzter Versuch: zusammengesetzte Wörter trennen und Gleichbedeutendes zulassen („Dinkelnudeln“ -> dinkel + nudel)
  const z = falten(t).split(/[\s,-]+/).filter(w => w.length > 1).flatMap(w => { const m = w.match(TEIL); return m ? [m[1].replace(/(?<!s)s$/, ''), m[2]] : [w]; }).map(w => GLEICH.find(g => g.includes(w)) || [woerter(w)[0] || w]);
  return z.some(g => g.length > 1) || z.length > q.length ? l.filter(x => z.every((g, i) => g.some(w => x.f.includes(w)))) : [];
}
/** Stückzahl unbrauchbar? „1 Stück“ meint oft die ganze Packung, bei Küchenrollen stehen die Blätter da */
const stUnklar = (x, w) => x.e === 'st' && w.e === 'st' && w.m > 2 && (x.m === 1 || (x.p || x.x) / x.m / (w.r / w.m) <= .3);
/** Alle Preise, die zu einem Listeneintrag passen (alle Läden, ohne Datum) */
function treffer(a, wo = 0) {
  const s = (wo ? 'v' : '') + (a.w ? 'w' + a.w : a.c ? 'c' + a.c : 't' + falten(a.t)); let l = merk.get(s); if (l) return l; const Q = wo ? VORBEI : P;
  if (a.w) {
    const w = WAREN[a.w]; l = Q.filter(x => x.w ? x.w === w.id : passt(w, x.f, x.g, x.h));
    if (w.e !== 'ml' && ['og', 'sn', 'br', 'fl'].includes(w.g)) l = l.filter(x => x.e !== 'ml');
    const klein = /^(bier|radler|alkoholfreibier|wasser|katzenfutter|hundefutter|energy)$/.test(w.id) ? .05 : .2;
    // Unplausibles raus: Grundpreis weit weg vom Üblichen heißt fast immer, dass es ein anderes Produkt ist
    l = l.filter(x => { const p = x.p || x.x; if (x.m && gleichE(x.e, w.e) && !stUnklar(x, w) && !(x.e === 'ml' && /^(bruehe|puddingpulver)$/.test(w.id))) { // dort steht, wie viel Liter es ergibt
      if (x.m < w.m * klein && !x.o) return false; /* o: lose Ware an der Theke, Preis je 100 g */ const v = p / x.m / (w.r / w.m); return v > .3 && v < 8; } return p > w.r * .35 && p < w.r * 4; });
  } else {
    l = textSuche(a.t, Q);
    if (a.c) { const g = Q.filter(x => x.c === a.c); if (g.length) l = [...new Set([...g, ...l])]; }
  }
  merk.set(s, l); return l;
}
const gilt = (x, tag) => (!x.v || x.v <= tag) && (!x.t || x.t >= tag);
const zuzahlen = (x, app) => app && x.x ? (x.p ? Math.min(x.p, x.x) : x.x) : x.p;
/** Gewünschte Menge eines Eintrags: {m, e}; ohne Angabe einfach eine Packung */
const wunsch = a => a.w ? {m: WAREN[a.w].m * a.q, e: WAREN[a.w].e} : {m: 0, e: ''};
/** Wie viele Packungen braucht man? Fehlt am Ende höchstens eine Viertelpackung, reicht es trotzdem. */
function packungen(x, a) {
  const w = wunsch(a); if (!w.m || !x.m || !gleichE(x.e, w.e) || (a.w && stUnklar(x, WAREN[a.w]))) return a.q;
  return Math.max(1, Math.ceil(w.m / x.m - .2501));
}
/** Mittlerer Wert. Bei gerader Anzahl zwischen den beiden mittleren, aber nah am kleineren: ein einzelner teurer Preis soll nicht alles verzerren */
const mitte = l => { const s = [...l].sort((a, b) => a - b), n = s.length; if (!n) return 0; const a = s[(n - 1) >> 1], b = s[n >> 1]; return Math.round(Math.min((a + b) / 2, a * 1.25)); };
/** Üblicher Preis eines Eintrags. Nur für den Preisalarm („ist das Angebot wirklich günstig?“), wird nie angezeigt oder mitgerechnet */
function ueblich(a) {
  // Je Laden der günstigste Normalpreis, davon die Mitte: ein einzelner Laden soll nicht den Ausschlag geben
  const l = treffer(a), je = {}; for (const x of l) if (!x.a && !x.q && !x.r && !x.u && x.p) { const p = x.p * packungen(x, a); if (!je[x.k] || p < je[x.k]) je[x.k] = p; }
  const fest = Object.values(je); if (fest.length) return mitte(fest);
  const pro = l.filter(x => x.q && x.p).map(x => x.p * packungen(x, a)); if (pro.length && !a.w) return mitte(pro); // Normalpreise aus Prospekten sind meist Markenware
  if (a.w) return WAREN[a.w].r * a.q;
  const alt = l.filter(x => x.s).map(x => x.s * packungen(x, a)); if (alt.length) return mitte(alt);
  return l.length ? Math.round(mitte(l.map(x => (x.p || x.x) * packungen(x, a))) * 1.25) : 0; // nur Angebote bekannt: der Normalpreis liegt darüber
}
/** Abgelaufene Angebote eines Eintrags: je Laden das günstigste [{k, x}] */
function frueher(a, laeden) {
  const je = {}; for (const x of treffer(a, 1)) if (laeden.includes(x.k)) { const p = x.p * packungen(x, a); if (!je[x.k] || p < je[x.k].p) je[x.k] = {k: x.k, x, p}; }
  return Object.values(je).sort((x, y) => x.p - y.p);
}
const gleicherArtikel = (e, a) => a.w ? e.w === a.w : a.c && e.c ? e.c === a.c : !e.w && falten(e.t) === falten(a.t);
/** Alle Preise eines Eintrags in einem Laden, günstigster zuerst: [{p gesamt, st Packungen, x Preis}] */
function preiseIn(a, k, o) {
  const eig = (o.eigene || []).filter(e => e.k === k && gleicherArtikel(e, a)).map(e => ({...e, eigen: 1}));
  let l = treffer(a).filter(x => x.k === k && gilt(x, o.tag) && zuzahlen(x, o.app)); if (eig.length) l = l.filter(x => !x.d).concat(eig);
  let q = l.map(x => { const st = packungen(x, a); return {p: zuzahlen(x, o.app) * st, st, x}; });
  // Der Online-Shop kann andere Preise haben als die Filiale: zählt nur, wenn sonst nichts bekannt ist (u: 1). Der Edeka-Shop ist meist rund 20 % teurer als das Regal.
  // Von Rewe ist fast das ganze Sortiment bekannt (u: 2): zählt neben Angeboten und geht fremden Kassenbons vor
  // In JustCart geteilte Bons mit Packungsgröße zählen 30 Tage lang wie andere Preise, danach (und ohne Größe) nur für Lücken
  const frisch = z => z.x.j && z.x.m && Date.parse(o.tag) - Date.parse(z.x.d) <= 30 * 864e5;
  if (q.some(z => z.x.u === 2)) q = q.filter(z => !z.x.r || frisch(z)); else if (q.some(z => !z.x.u)) q = q.filter(z => !z.x.u);
  // Fremde Kassenbons füllen vor allem Lücken. Neben anderen Preisen zählen nur Eigenmarken, ohne Menge nur, wenn sonst keine einzelne Packung bekannt ist
  const sonst = q.filter(z => !z.x.r || frisch(z)); if (sonst.length) q = q.filter(z => !z.x.r || frisch(z) || (z.x.b && (z.x.m || !sonst.some(s => s.st === 1))));
  return q.sort((x, y) => x.p - y.p || (y.x.m || 0) - (x.x.m || 0));
}
/** Bester bekannter Preis in einem Laden: {p, st, x} oder null. Es wird nichts geschätzt. */
const besterPreis = (a, k, o) => preiseIn(a, k, o)[0] || null;
/** Ist ein Preis ein zeitlich begrenztes Angebot, ein fester Preis oder vom Nutzer eingetragen? */
const preisArt = x => x.eigen ? 'eigen' : x.r ? 'bon' : x.u ? 'online' : x.a ? 'angebot' : 'fest';
/** Günstigster Festpreis in einem Laden */
const festPreis = (a, k, o) => preiseIn(a, k, o).find(q => preisArt(q.x) === 'fest') || null;
/** Grundpreis einer Packung in Cent: {w, e: 'kg' | 'l' | 'st'}, null wenn die Packungsgröße fehlt oder unsinnig klein ist */
const grundpreis = (x, p) => !p || !x.m || x.m < (x.e === 'st' ? 2 : 5) ? null : x.e === 'st' ? {w: p / x.m, e: 'st'} : {w: p / x.m * 1000, e: x.e === 'g' ? 'kg' : 'l'};
/** Sortierung nach Grundpreis: Kilo und Liter zuerst, dann Stück, Unbekanntes ans Ende */
const nachGrund = (x, y) => { const r = g => !g ? 2 : g.e === 'st' ? 1 : 0; return r(x) - r(y) || (x && y ? x.w - y.w : 0); };
/** Günstigster Grundpreis eines Eintrags über alle Läden: {k, x, g} */
function kiloBester(a, laeden, o) {
  const l = laeden.flatMap(k => preiseIn(a, k, o).map(({x}) => ({k, x, g: grundpreis(x, zuzahlen(x, o.app))}))).filter(q => q.g); if (!l.length) return null;
  const st = l.filter(q => q.g.e === 'st').length, will = a.w ? WAREN[a.w].e === 'st' : st > l.length / 2; // Stück und Kilo nicht mischen
  return l.filter(q => (q.g.e === 'st') === will).sort((p, q) => p.g.w - q.g.w)[0] || null;
}
/** Vergleicht eine Liste in allen Läden: {laeden: [...], mix: {1: ..., 2: ..., 3: ...}, ohne: [...], anzahl}. Mehr bekannte Preise gehen vor, erst dann zählt die Summe: sonst sähe ein Laden billig aus, nur weil Preise fehlen. */
function vergleichen(liste, laeden, o) {
  const ohne = [], tab = [];
  for (const a of liste) { const r = {}; for (const k of laeden) r[k] = besterPreis(a, k, o); if (Object.values(r).some(Boolean)) tab.push({a, r}); else ohne.push(a); }
  const plan = ks => {
    let p = 0, da = 0; const je = {}, fehlt = []; ks.forEach(k => je[k] = []);
    for (const {a, r} of tab) {
      let b = null, bk = null; for (const k of ks) { const q = r[k]; if (q && (!b || q.p < b.p)) { b = q; bk = k; } }
      if (!b) { fehlt.push(a); continue; } p += b.p; da++; je[bk].push({a, ...b});
    }
    return {ks, p, da, fehlt, je, n: ks.filter(k => je[k].length).length};
  };
  const besser = (x, y) => !y || x.da > y.da || (x.da === y.da && (x.p < y.p || (x.p === y.p && x.n < y.n)));
  const einzeln = laeden.map(k => plan([k])).sort((x, y) => y.da - x.da || x.p - y.p), mix = {1: einzeln[0]};
  for (const g of [2, 3]) { let b = mix[g - 1]; const geh = (i, ks) => { if (ks.length === g) { const p = plan(ks); if (besser(p, b)) b = p; return; } for (let j = i; j < laeden.length; j++) geh(j + 1, [...ks, laeden[j]]); }; if (tab.length > 1) geh(0, []); mix[g] = b; }
  return {laeden: einzeln, mix, ohne, anzahl: tab.length};
}
