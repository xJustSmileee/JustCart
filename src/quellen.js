/* ---------- Preise lesen: jede Quelle liefert eine Liste von Preisen ----------
   {k Laden, n Name, b Marke, m Menge, e g|ml|st, p Cent, a Angebot, v ab, t bis, s alter Preis, x nur mit App/Karte: Cent, c Barcode, d gemeldet am} */
const LAEDEN = {
  lidl: {n: 'Lidl', f: '#0050AA', t: '#FFF000'}, penny: {n: 'Penny', f: '#CD1414', t: '#fff'}, sued: {n: 'ALDI Süd', f: '#001E5F', t: '#6BD6F5'}, nord: {n: 'ALDI Nord', f: '#1D3C8F', t: '#fff'},
  netto: {n: 'Netto', f: '#FFE100', t: '#D0021B'}, kauf: {n: 'Kaufland', f: '#E10915', t: '#fff'}, edeka: {n: 'Edeka', f: '#FFE500', t: '#1B4B9B'}, markt: {n: 'Marktkauf', f: '#D9541E', t: '#fff'},
  norma: {n: 'Norma', f: '#B5121B', t: '#FFE600'}
};
const tagIso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/** Nächster Wochentag ab heute (0 = Sonntag) */
const naechster = (tag, ab = new Date()) => { const d = new Date(ab); d.setDate(d.getDate() + (tag - d.getDay() + 7) % 7); return tagIso(d); };
const TEXT = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', eacute: 'é', egrave: 'è', ndash: '–', reg: '®'};
const klar = t => String(t == null ? '' : t).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&(#x?[0-9a-f]+|\w+);/gi, (g, x) => x[0] === '#' ? String.fromCodePoint(/^#x/i.test(x) ? parseInt(x.slice(2), 16) : +x.slice(1)) : TEXT[x] || g).replace(/[\s\u00a0\u00ad]+/g, ' ').trim();
const cent = p => { const z = typeof p === 'number' ? p : parseFloat(String(p == null ? '' : p).replace(/[^\d.,-]/g, '').replace(',', '.')); return isFinite(z) && z > 0 ? Math.round(z * 100) : 0; };
const zahl = s => parseFloat(String(s).replace(',', '.'));
const FAKTOR = {kg: ['g', 1000], g: ['g', 1], gr: ['g', 1], l: ['ml', 1000], liter: ['ml', 1000], ml: ['ml', 1], cl: ['ml', 10]};
/** „je 4 x 75 ml (1 l = 16.63)“ -> {m: 300, e: 'ml'} */
function mengeAus(text, preis) {
  const t = String(text || '').toLowerCase().replace(/\u00a0/g, ' ').replace(/(?<![\d.,])([1-9]\d?)\.(\d{3})(?=\s?-?\s?(?:g|gr|ml)(?![a-zäöü]))/g, '$1$2'), ohne = t.replace(/\([^)]*=[^)]*\)|\b1\s?(kg|l|liter)\s*=\s*[\d.,]+/g, ' ');
  let m = ohne.match(/(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*-?\s*(kg|gr|g|ml|cl|liter|l)(?![a-zäöü])/);
  if (m) { const [e, f] = FAKTOR[m[3]]; return {m: Math.round(m[1] * zahl(m[2]) * f), e}; }
  m = ohne.match(/(?<![\d.,])(\d+(?:[.,]\d+)?)\s*-?\s*(kg|gr|g|ml|cl|liter|l)(?![a-zäöü])/);
  if (m && zahl(m[1]) > 0) { const [e, f] = FAKTOR[m[2]]; return {m: Math.round(zahl(m[1]) * f), e}; }
  m = t.match(/\b(1|100)\s?-?(kg|g|l|liter|ml)\s*=\s*(?:€\s*)?(\d+(?:[.,]\d+)?)/);
  if (m && preis) { const [e, f] = FAKTOR[m[2]]; return {m: Math.round(preis / (zahl(m[3]) * 100) * m[1] * f), e}; }
  m = ohne.match(/(?:^|\s|je\s?|per\s)(100\s?-?\s?)?(kg|g)(?:[\s,.-]|$)/); if (m && (m[1] || m[2] === 'kg')) return {m: m[1] ? 100 : 1000, e: 'g'};
  m = ohne.match(/(\d+)\s*[x×]\s*\d+\s*(?:blatt|tücher)/); if (m) return {m: +m[1], e: 'st'}; // „4 x 64 Blatt“ sind 4 Rollen
  m = ohne.match(/(?<![\d.,])(\d+)\s*(?:-?\s*(?:stück|stk|st\b|rollen|blatt|tabs|beutel|wl|anwendungen|waschladungen|eier)|er\b)/);
  if (m && +m[1]) return {m: +m[1], e: 'st'};
  return {m: 0, e: ''};
}
const satz = (k, n, b, groesse, p, r = {}) => {
  n = klar(n).replace(/[®™*]+/g, '').trim(); b = klar(b).replace(/[®™*]+/g, '').trim(); if (!n || !p) return null;
  if (b && n.toLowerCase().startsWith(b.toLowerCase() + ' ')) n = n.slice(b.length).trim();
  if (/müll|abfall|gefrierbeutel|kompostbeutel/i.test(n)) groesse = String(groesse).replace(/[\d.,]+[\s-]?(?:l|liter)(?![a-zäöü])/gi, ' '); // Beutel zählen nach Stück, nicht nach Litern
  const o = {k, n: n.slice(0, 90), b: b.slice(0, 40), p, ...mengeAus(groesse, p)};
  for (const [s, w] of Object.entries(r)) if (w) o[s] = w;
  if (o.s && o.s <= p) delete o.s;
  return o;
};
const nurEinmal = l => { const da = new Set(); return l.filter(x => { if (!x) return false; const s = [x.k, x.b, x.n, x.m, x.p, x.v].join('|').toLowerCase(); return da.has(s) ? false : da.add(s); }); };
const nextDaten = h => { const m = h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/); if (!m) throw new Error('format'); const a = JSON.parse(m[1]).props.pageProps.apiData; return typeof a === 'string' ? JSON.parse(a) : a; };

const SUED_GRUPPE = {tiefkuehlung: 'tk', 'fleisch-fisch': 'fl', wurst: 'fl', 'milchprodukte': 'mi', kaese: 'mi', backwaren: 'br', suessigkeiten: 'sn', getraenke: 'ge', saucen: 'vo', konserven: 'vo', nudeln: 'vo', backzutaten: 'vo', drogerie: 'dr', haushalts: 'ha', tierbedarf: 'ti', babyartikel: 'ti'};

/** Sortimentsseiten von ALDI Nord und die Warengruppe dahinter ('' = ungeprüft) */
const NORD_SEITEN = {'obst-gemuese': 'og', 'backwaren-aufstriche-cerealien': 'br', 'snacks-suessigkeiten': 'sn', 'eis-kuchen-desserts': '', milchprodukte: 'mi', 'fleisch-wurst': 'fl', 'fisch-meeresfruechte': 'fl', vorraete: '', fertiggerichte: '', 'getraenke-heissgetraenke': 'ge', 'alkoholische-getraenke': 'ge', 'kosmetik-pflege': 'dr', babybedarf: 'ti', haushalt: 'ha', 'tierbedarf-tierfutter': 'ti'};
const NORD_GRUPPE = {'tk-obst-gemuese': 'tk', 'tiefkuehlfisch-dosenfisch': '', 'waffeleis-stieleis': 'tk', 'eisbecher-toppings': '', tiefkuehlpizza: 'tk', nudeln: 'vo', reis: 'vo', 'mehl-zucker': 'vo', gemuesekonserven: 'vo', obstkonserven: 'vo', 'gewuerze-kraeuter': 'vo', 'fett-oele-essig': 'vo', 'dips-saucen-dressings': 'vo', eier: 'mi'};
const tagSek = z => z ? tagIso(new Date(z * 1000)) : '';

const LESER = {
  norddauer(h) {
    const m = h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/); if (!m) throw new Error('format');
    const pp = JSON.parse(m[1]).props.pageProps, st = typeof pp.algoliaState === 'string' ? JSON.parse(pp.algoliaState) : pp.algoliaState; if (!st || !st.initialResults) return []; // Übersichtsseite
    const [, ober = '', unter = ''] = String((pp.page || {})['@path'] || '').match(/sortiment\/([^/]+)\/([^/]+)/) || [], g = unter in NORD_GRUPPE ? NORD_GRUPPE[unter] : NORD_SEITEN[ober] || '', bald = Date.now() / 1000 + 60 * 86400;
    return Object.values(st.initialResults).flatMap(x => (x.results || [])[0] ? x.results[0].hits : []).map(i => {
      const q = i.currentPrice; if (!q || !q.priceValue || i.isRecall) return null; const kurz = q.validUntil && q.validUntil < bald, sp = q.strikePrice && cent(q.strikePrice.strikePriceValue), bp = (q.basePrice || [])[0];
      return satz('nord', i.name, i.brandName, [i.salesUnit, bp ? `1 ${bp.basePriceScale} = ${bp.basePriceValue}` : ''].join(' '), cent(q.priceValue), {a: sp && kurz ? 1 : 0, s: sp, v: tagSek(q.validFrom) > tagIso(new Date()) ? tagSek(q.validFrom) : '', t: kurz ? tagSek(q.validUntil) : '', g});
    });
  },
  norma(h, u = '') {
    const d = u.match(/,-(\d\d)\.(\d\d)\.(\d\d)\//), v = d ? `20${d[3]}-${d[2]}-${d[1]}` : '', f = (a, re) => klar((a.match(re) || [])[1]);
    if (!v) return []; const t = naechster(6, new Date(v + 'T12:00'));
    return (h.match(/<article[\s\S]*?<\/article>/g) || []).map(a => {
      const inh = f(a, /txt-inh">([\s\S]*?)<\/li/).replace(/zzgl.*$/i, '').replace(/^z\.\s?B\..*?(?=je )/i, ''), n = f(a, /headline">([\s\S]*?)<\/h3/); if (!/\d\s?(?:g|kg|l|ml|cl|stück|blatt|rollen)\b/i.test(inh) || /vogel|futterkette|streufutter|halbkokos/i.test(n)) return null;
      return satz('norma', n, f(a, /supplier">([^<]*)/), inh, cent(f(a, /wrapper-price"><span aria-label="([^"]*)/)), {a: 1, v, t, s: cent(f(a, /wrapper-uvp">([^<]*)/).replace(/^\D+/, ''))});
    });
  },
  penny(h) {
    const l = [];
    for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let d; try { d = JSON.parse(m[1]); } catch (e) { continue; }
      for (const q of d['@graph'] || []) if (q['@type'] === 'OfferCatalog') for (const {item: i} of q.itemListElement || []) {
        const o = i && i.offers; if (!o) continue;
        const app = /app/i.test(o.description || ''), p = cent(+o.price), marke = (i.name.match(/^(?:[A-ZÄÖÜ0-9&’'.-]{2,}\s+)+(?=\S)/) || [''])[0].trim();
        const s = satz('penny', i.name, marke, i.description || i.name, p, {a: 1, v: o.validFrom, t: o.validThrough});
        if (s) { if (app) { s.x = p; s.p = 0; } l.push(s); }
      }
    }
    return l;
  },
  nord(h) {
    const l = [];
    for (const [art, x] of nextDaten(h)) if (art === 'OFFER_GET' && x.res && x.res.algoliaDataMap) for (const i of Object.values(x.res.algoliaDataMap)) {
      const q = i.currentPrice || (i.promotionPrices || [])[0]; if (!q) continue;
      const tag = z => z ? tagIso(new Date(z * 1000)) : '', bp = (q.basePrice || [])[0], p = cent(q.priceValue);
      const gr = [i.salesUnit, bp ? `1 ${bp.basePriceScale} = ${bp.basePriceValue}` : '', i.shortDescription].filter(Boolean).join(' ');
      l.push(satz('nord', i.name, i.brandName, gr, p, {a: 1, v: tag(q.validFrom), t: tag(q.validUntil), s: q.strikePrice && cent(q.strikePrice.strikePriceValue)}));
    }
    return l;
  },
  kauf(h) {
    const feld = (x, c) => { const m = x.match(new RegExp('class="k-product-tile__' + c + '">([\\s\\S]*?)</div>')); return m ? klar(m[1]) : ''; };
    return h.split('class="k-product-tile"').slice(1).map(x => {
      const t = feld(x, 'title'), u = feld(x, 'subtitle'), [normal, karte = ''] = x.split('k-product-tile__pricetags-loyalty');
      const preis = y => { const m = y.match(/k-price-tag__price">\s*([\d.,]+)/); return m ? cent(m[1]) : 0; };
      const alt = normal.match(/old-price-line-through">\s*([\d.,]+)/), ean = x.match(/\/schwarz\/(\d{8,13})_/), p = preis(normal), kp = preis(karte);
      const s = satz('kauf', u || t, u ? t : '', feld(x, 'unit-price') + ' ' + feld(x, 'base-price'), p || kp, {a: 1, t: naechster(3), s: alt && cent(alt[1]), x: kp, c: ean && ean[1]});
      if (s && !p) s.p = 0; return s;
    });
  },
  markt: h => LESER.edeka(h, 'markt'),
  edeka(h, k = 'edeka') {
    const g = h.match(/ltig vom\s*<strong>([\d.]+)<\/strong>\s*bis zum\s*<strong>([\d.]+)</), iso = d => d.split('.').reverse().join('-');
    return (h.match(/<article[\s\S]*?<\/article>/g) || []).map(a => {
      const m = a.match(/data-tracking-event="(\[&quot;show_promotion[^"]*)"/); if (!m) return null;
      let e; try { e = JSON.parse(klar(m[1]))[1]; } catch (_) { return null; }
      const t = klar(a), app = t.match(/App Preis von ([\d.,]+)/), fest = t.match(/(?:Rabattierter Preis|Festpreis) von ([\d.,]+)/), pr = t.match(/Insgesamt -(\d+)%/);
      const text = klar((a.match(/<p class="line-clamp-2">([\s\S]*?)<\/p>/) || [])[1]), p = fest ? cent(fest[1]) : app ? 0 : cent(e.promotion_item_price), x = app ? cent(app[1]) : 0;
      const s = satz(k, String(e.promotion_item_name || '').replace(/^(?:[A-ZÄÖÜ][\wäöüß/., ]{2,30} - )+(?=\S)/, ''), e.promotion_item_brand, text || e.promotion_item_name, p || x, {a: 1, v: g && iso(g[1]), t: g ? iso(g[2]) : (e.promotion_item_expiration_date || '').slice(0, 10), s: p && pr ? Math.round(p / (1 - pr[1] / 100)) : 0, x, c: /^(?!99999)\d{8,13}$/.test((e.promotion_item_included_products || [])[0]) && e.promotion_item_included_products[0]});
      if (s && !p) s.p = 0; return s;
    });
  },
  lidl(h) {
    return [...h.matchAll(/data-grid-data="([^"]*)"/g)].map(m => {
      let d; try { d = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); } catch (e) { return null; }
      const q = d.price; if (!q || !q.price || !/food|drogerie|getr|tiernahrung|wein, bier/i.test([d.category, (d.keyfacts || {}).wonCategoryPrimary].join(' ')) || q.price > 40) return null;
      return satz('lidl', d.fullTitle || d.title, d.brand && d.brand.name, [q.packaging && q.packaging.text, q.basePrice && q.basePrice.text, d.fullTitle].filter(Boolean).join(' '), cent(+q.price), {a: q.discount ? 1 : 0, s: q.discount && cent(+q.discount.deletedPrice), v: q.discount && q.startDate && q.startDate.slice(0, 10), t: q.discount && q.endDate && q.endDate.slice(0, 10)});
    });
  },
  sued(j) {
    const d = JSON.parse(j);
    return d.data.map(i => {
      const q = i.price, kat = (i.categories || []).map(c => c.urlSlugText).join(' '); if (!q || !q.amount || i.discontinued) return null;
      if (/technik|kleidung|garten|heimwerken|einrichtung|outdoor|spielzeug|sport-|autozub|bettw|silvester|schreibwaren|kueche-backen|blumen/.test(kat)) return null;
      const g = (Object.entries(SUED_GRUPPE).find(([w]) => kat.includes(w)) || [])[1];
      const aktion = /angebot/.test(kat), heute = tagIso(new Date()), ab = i.onSaleDate || '';
      return satz('sued', i.name, i.brandName, [i.sellingSize, i.name, q.comparison && i.contentUnit ? `1 ${i.contentUnit} = ${q.comparison / 100}` : ''].join(' '), cent(q.amount / 100), {a: aktion ? 1 : 0, t: aktion ? naechster(6, ab > heute ? new Date(ab) : new Date()) : '', v: ab > heute ? ab : '', s: q.wasPriceDisplay && cent(q.wasPriceDisplay), g});
    });
  },
  /** Open Prices: von Freiwilligen gemeldete Regalpreise (Lizenz ODbL) */
  offen(j) {
    const WER = {'netto marken-discount': 'netto', 'netto city': 'netto', kaufland: 'kauf', lidl: 'lidl', edeka: 'edeka', penny: 'penny', 'aldi süd': 'sued', 'aldi nord': 'nord', marktkauf: 'markt', norma: 'norma'}, alt = tagIso(new Date(Date.now() - 150 * 864e5));
    return JSON.parse(j).items.map(i => {
      const o = i.location || {}, k = WER[String(o.osm_brand || o.osm_name || '').toLowerCase()], w = i.product; if (!k || !w || !w.product_name || i.duplicate_of) return null;
      if (i.date < alt && !/netto|lidl|edeka|markt|penny/.test(k)) return null; // ältere Meldungen nur bei Läden, die selbst wenig veröffentlichen
      const p = i.price_is_discounted ? i.price_without_discount : i.price;
      const s = satz(k, w.product_name, String(w.brands || '').split(',')[0], '', cent(p), {c: w.code, d: i.date});
      const e = {g: 'g', ml: 'ml', kg: 'g', l: 'ml'}[String(w.product_quantity_unit || 'g').toLowerCase()];
      if (s && w.product_quantity > 0 && e) { s.m = Math.round(w.product_quantity); s.e = e; }
      return s;
    });
  }
};
/** Welche Adressen gehören zu einer Quelle? `weiter` liefert bei mehrseitigen Quellen die übrigen Seiten. */
const QUELLEN = {
  norddauer: {std: 168, gross: 1, l: ['nord', 'lidl', 'penny', 'sued', 'netto', 'kauf', 'edeka', 'markt', 'norma'], u: () => Object.keys(NORD_SEITEN).map(x => `https://www.aldi-nord.de/sortiment/${x}.html`),
    weiter: (h, u) => { const o = u.match(/sortiment\/([^.]+)/)[1]; return [...new Set([...h.matchAll(new RegExp('"path":"(/sortiment/' + o + '/[a-z0-9-]+)"', 'g')), ...h.matchAll(new RegExp('\\\\"path\\\\":\\\\"(/sortiment/' + o + '/[a-z0-9-]+)\\\\"', 'g'))].map(m => m[1]))].filter(x => !/tragetaschen|editionsweine/.test(x)).map(x => `https://www.aldi-nord.de${x}.html`); }},
  norma: {std: 12, l: ['norma'], u: () => ['https://www.norma-online.de/de/angebote/'],
    weiter: h => [...new Set([...h.matchAll(/href="(\/de\/angebote\/ab-[^"?]*-t-\d+\/)"/g)].map(m => m[1]))].filter(x => !/startschuss|vogelfutter|kfz|heimwerker|style|stylish|wohlfuehlen|licht|naechte/.test(x)).slice(0, 40).map(x => 'https://www.norma-online.de' + x)},
  penny: {std: 12, l: ['penny'], u: () => ['https://www.penny.de/angebote']},
  nord: {std: 12, l: ['nord'], u: () => ['https://www.aldi-nord.de/angebote.html']},
  kauf: {std: 12, l: ['kauf'], u: () => ['https://filiale.kaufland.de/angebote/uebersicht.html']},
  edeka: {std: 12, l: ['edeka'], u: e => [e.edeka && /^\d{4,8}$/.test(e.edeka.id) ? `https://www.edeka.de/maerkte/${e.edeka.id}/angebote/` : 'https://www.edeka.de/angebote/']},
  markt: {std: 12, l: ['markt'], braucht: e => e.markt && /^\d{4,8}$/.test(e.markt.id), u: e => [`https://www.edeka.de/maerkte/${e.markt.id}/angebote/`]},
  lidl: {std: 24, l: ['lidl'], u: () => ['suesswaren-snacks/h10096205', 'alkoholfreies/h10067585', 'bier/h10067586', 'beauty-koerperpflege/h10067563', 'tiernahrung/h10071025'].map(x => 'https://www.lidl.de/h/' + x)},
  sued: {std: 48, l: ['sued', 'nord', 'lidl', 'penny', 'netto', 'kauf', 'edeka', 'markt', 'norma'], u: () => ['https://api.aldi-sued.de/v3/product-search?currency=EUR&serviceType=walk-in&limit=60&offset=0'],
    weiter: j => { const n = Math.min(6000, JSON.parse(j).meta.pagination.totalCount), l = []; for (let o = 60; o < n; o += 60) l.push('https://api.aldi-sued.de/v3/product-search?currency=EUR&serviceType=walk-in&limit=60&offset=' + o); return l; }},
  offen: {std: 168, l: Object.keys(LAEDEN), u: () => { const d = new Date(); d.setDate(d.getDate() - 365); return ['https://prices.openfoodfacts.org/api/v1/prices?currency=EUR&location__osm_address_country_code=DE&order_by=-date&size=100&date__gte=' + tagIso(d) + '&page=1']; },
    weiter: (j, u) => { const n = Math.min(100, JSON.parse(j).pages), l = []; for (let s = 2; s <= n; s++) l.push(u.replace(/page=1$/, 'page=' + s)); return l; }}
};
/** Lädt eine Quelle. holen(url) -> Text */
async function quelleLesen(q, einst, holen, stand = () => {}) {
  const Q = QUELLEN[q], erste = Q.u(einst), l = []; let fertig = 0, fehler = 0, gesamt = erste.length;
  const eine = async u => { const t = await holen(u); const r = q === 'norma' ? LESER.norma(t, u) : LESER[q](t); l.push(...r); stand(++fertig / gesamt); return t; };
  const kopf = await Promise.allSettled(erste.map(eine)); fehler += kopf.filter(x => x.status === 'rejected').length;
  if (fehler === erste.length) throw kopf[0].reason;
  if (Q.weiter) {
    const rest = [...new Set(kopf.flatMap((k, i) => k.status === 'fulfilled' ? Q.weiter(k.value, erste[i]) : []))]; gesamt += rest.length; let i = 0;
    await Promise.all([0, 1, 2, 3].map(async () => { while (i < rest.length) { const u = rest[i++]; try { await eine(u); } catch (e) { fehler++; } } }));
    if (fehler > gesamt / 3) throw new Error('unvollständig');
  }
  let aus = nurEinmal(l);
  if (q === 'offen') { const neu = new Map(); aus.sort((a, b) => a.d < b.d ? 1 : -1).forEach(x => { const s = x.k + x.c; if (!neu.has(s)) neu.set(s, x); }); aus = [...neu.values()]; }
  if (!aus.length) throw new Error('leer');
  return aus;
}
/** Filialen von Edeka und Marktkauf einer Stadt: [{id, n}] */
function filialenLesen(h) {
  const l = []; for (const x of h.split('<disclosure-panel').slice(1)) { const n = x.match(/market_name&quot;:&quot;([\s\S]*?)&quot;/), i = x.match(/\/maerkte\/(\d{4,8})\/angebote/), o = x.match(/<address[^>]*>([\s\S]*?)<\/address>/); if (n && i && !l.some(y => y.id === i[1])) l.push({id: i[1], n: klar(n[1]), o: o ? klar(o[1]) : ''}); }
  return l;
}
const staedteLesen = h => [...new Set([...h.matchAll(/\/maerkte\/ballungsgebiete\/([a-z0-9-]+)\//g)].map(m => m[1]))];
