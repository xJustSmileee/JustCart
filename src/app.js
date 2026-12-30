/* ---------- Grundlagen ---------- */
const N = window.JustCartNative || null, WEB = !N && !!document.querySelector('meta[name=app-web]'), VERSION = document.querySelector('meta[name=app-version]').content;
const $ = (s, o = document) => o.querySelector(s), esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const euro = c => (c / 100).toFixed(2).replace('.', ',') + ' €', heute = () => tagIso(new Date());
const datum = d => d ? d.slice(8, 10).replace(/^0/, '') + '.' + d.slice(5, 7).replace(/^0/, '') + '.' : '';
const IC = {liste: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', bon: '<path d="M5 3v18l2.3-1.6L9.7 21l2.3-1.6 2.3 1.6 2.4-1.6L19 21V3zM9 8h6M9 12h6"/>', lupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', mehr: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', ok: '<path d="m5 12 5 5 9-10"/>', zu: '<path d="M6 6l12 12M18 6 6 18"/>', scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 9v6M12 9v6M16 9v6"/>', plus: '<path d="M12 5v14M5 12h14"/>', teil: '<circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="m8.3 11 6.4-3.8M8.3 13l6.4 3.8"/>', glocke: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', foto: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', neu: '<path d="M20 11a8 8 0 1 0-1 5M20 5v6h-6"/>', muell: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', kacheln: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M17 14v6M14 17h6"/>'};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`, schild = k => `<span class="laden" style="background:${LAEDEN[k].f};color:${LAEDEN[k].t}">${LAEDEN[k].n}</span>`;
let toastZ; const melden = t => { const e = $('#toast'); e.textContent = t; e.className = 'an'; clearTimeout(toastZ); toastZ = setTimeout(() => e.className = '', 3200); };

/* ---------- Daten ---------- */
const lager = {lies: n => { try { return N ? N.lies(n) : localStorage.getItem('jc_' + n) || ''; } catch (e) { return ''; } }, schreib: (n, t) => { try { return N ? N.schreib(n, t) : (localStorage.setItem('jc_' + n, t), true); } catch (e) { return false; } }};
const LEER = {v: 1, start: false, liste: [], laeden: ['lidl', 'penny', 'sued', 'netto', 'kauf', 'edeka', 'markt'], max: 1, app: false, edeka: null, markt: null, eigene: [], alarm: [], gemeldet: [], oft: {}, design: 'auto'};
const pruefen = d => { if (!d || d.v !== 1 || !Array.isArray(d.liste)) return null; const n = {...LEER, ...d}; for (const k of ['liste', 'laeden', 'eigene', 'alarm', 'gemeldet']) if (!Array.isArray(n[k])) n[k] = [...LEER[k]]; n.laeden = n.laeden.filter(k => Object.hasOwn(LAEDEN, k)); const gut = a => a && (a.w ? Object.hasOwn(WAREN, a.w) : typeof a.t === 'string' && a.t); n.liste = n.liste.filter(gut).map(a => ({...a, id: +a.id || Math.random(), q: Math.min(99, Math.max(1, Math.round(+a.q) || 1))})); n.alarm = n.alarm.filter(gut); n.eigene = n.eigene.filter(e => gut(e) && Object.hasOwn(LAEDEN, e.k) && +e.p > 0); if (!n.oft || typeof n.oft !== 'object') n.oft = {}; return n; };
const json = t => { try { return JSON.parse(t); } catch (e) { return null; } };
let D = pruefen(json(lager.lies('daten'))) || pruefen(json(lager.lies('daten_alt'))) || structuredClone(LEER), Q = json(lager.lies('preise')) || {};
const sichern = () => { if (!lager.schreib('daten', JSON.stringify(D))) melden('Speichern hat nicht geklappt. Ist der Speicher voll?'); };
const opt = () => ({tag: heute(), app: D.app, eigene: D.eigene}), offen = () => D.liste.filter(a => !a.ok);
const nameVon = a => a.w ? WAREN[a.w].n : a.t, emoVon = a => a.w ? WAREN[a.w].i : '🛒';
const groesse = (m, e) => !m ? '' : e === 'st' ? m + '\u00a0Stück' : m >= 1000 ? String(Math.round(m / 10) / 100).replace('.', ',') + (e === 'g' ? '\u00a0kg' : '\u00a0l') : m + '\u00a0' + e;
const produkt = x => [x.b, x.n].filter(Boolean).join(' ');
/** Artikel in den eigenen Läden: günstigster Preis über alle */
function bester(a) { let b = null; for (const k of D.laeden) { const q = besterPreis(a, k, opt()); if (q && !q.ca && (!b || q.p < b.p)) b = {...q, k}; } return b; }

/* ---------- Preise holen ---------- */
const warte = {}; let nr = 0;
window.jcAntwort = (id, status) => { const w = warte[id]; if (!w) return; delete warte[id]; clearTimeout(w.z); status === 200 ? w.ok(N.abholen(id)) : w.nein(new Error('HTTP ' + status)); };
const holen = u => N ? new Promise((ok, nein) => { const id = 'h' + (++nr); warte[id] = {ok, nein, z: setTimeout(() => { delete warte[id]; nein(new Error('zeit')); }, 60000)}; N.holen(id, u); }) : fetch(WEB ? u : '/holen?u=' + encodeURIComponent(u)).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
const kennung = q => q === 'edeka' || q === 'markt' ? (D[q] || {}).id || '' : '';
const noetig = q => QUELLEN[q].l.some(k => D.laeden.includes(k)) && !(QUELLEN[q].braucht && !QUELLEN[q].braucht(D));
const altQ = q => { const s = Q[q]; if (!s || s.i !== kennung(q)) return true; const z = new Date(s.z), j = new Date(); return Date.now() - s.z > QUELLEN[q].std * 36e5 || (QUELLEN[q].std < 24 && z.getDate() !== j.getDate()) || s.v !== VERSION; };
let laeuft = false; const status = {};
/** Webapp: Browser dürfen die Ladenseiten nicht lesen, darum holt GitHub die Preise zweimal am Tag (src/preise.mjs) */
let webZeit = 0;
async function webLaden(alles) {
  if (!alles && Date.now() - webZeit < 36e5) return; laeuft = true; const b = $('#lade'); if (b) { b.hidden = false; b.firstChild.style.width = '50%'; } let ok = false;
  try { const r = await fetch('preise.json', {cache: 'no-cache'}); if (!r.ok) throw new Error('HTTP ' + r.status); const n = await r.json(); for (const q of Object.keys(QUELLEN)) { delete status[q]; if (n[q] && Array.isArray(n[q].l)) Q[q] = {z: n[q].z, l: n[q].l}; else { delete Q[q]; status[q] = 'fehlt'; } } webZeit = Date.now(); ok = true; lager.schreib('preise', JSON.stringify(Q)); } catch (e) { console.warn('Preise: ' + e); }
  preiseSetzen(Q); laeuft = false; if (b) b.hidden = true; malen(); if (blattMalen) blattMalen(); if (!ok) melden('Keine neuen Preise bekommen. Hast du Internet?');
}
async function aktualisieren(alles) {
  if (laeuft) return; if (WEB) return webLaden(alles); const l = Object.keys(QUELLEN).filter(q => noetig(q) && (alles || altQ(q))); if (!l.length) return;
  laeuft = true; const teil = {}, b = $('#lade'); if (b) b.hidden = false;
  const zeig = () => { if (b) b.firstChild.style.width = Math.max(5, l.reduce((s, q) => s + (teil[q] || 0), 0) / l.length * 100) + '%'; }; zeig();
  await Promise.all(l.map(async q => { const i = kennung(q); try { const p = await quelleLesen(q, D, holen, s => { teil[q] = s; zeig(); }); p.forEach(x => delete x.f); Q[q] = {z: Date.now(), i, v: VERSION, l: p}; delete status[q]; } catch (e) { status[q] = e.message; } teil[q] = 1; zeig(); }));
  lager.schreib('preise', JSON.stringify(Q, (k, v) => k === 'f' ? undefined : v)); preiseSetzen(Q); laeuft = false; if (b) b.hidden = true;
  if (!ALARM) { malen(); if (blattMalen) blattMalen(); if (l.every(q => status[q])) melden('Keine neuen Preise bekommen. Hast du Internet?'); }
}

/* ---------- Seiten ---------- */
let S = 'liste', suche = '', filter = '', blattMalen = null;
const NAV = [['liste', 'Liste', 'liste'], ['vergleich', 'Vergleich', 'bon'], ['preise', 'Preise', 'lupe'], ['mehr', 'Mehr', 'mehr']];
function malen() {
  const o = $('#seite').scrollTop; $('#nav').innerHTML = NAV.map(([s, t, i]) => `<button data-s="${s}" ${S === s ? 'aria-current="page"' : ''}>${ic(i)}${t}</button>`).join('');
  const alt = Math.max(0, ...Object.values(Q).map(q => q.z || 0)), stand = laeuft ? 'Preise werden geladen …' : alt ? 'Preise von ' + (tagIso(new Date(alt)) === heute() ? 'heute' : datum(tagIso(new Date(alt)))) : 'Noch keine Preise';
  $('#kopf').innerHTML = `<h1>${{liste: 'Einkaufsliste', vergleich: 'Vergleich', preise: 'Preise', mehr: 'Mehr'}[S]}${S === 'mehr' ? '' : `<small>${stand}</small>`}</h1>`;
  $('#leiste').innerHTML = S === 'liste' ? unten() : ''; $('#seite').innerHTML = SEITE[S](); $('#seite').scrollTop = o; if (S === 'preise') ergebnis();
}
const gehe = s => { S = s; $('#seite').scrollTop = 0; malen(); };
function unten() {
  const l = offen(); if (!l.length || !D.laeden.length || !P.length) return ''; const v = vergleichen(l, D.laeden, opt()); if (!v.anzahl) return ''; const e = v.mix[1], z = v.mix[2], s = e.p - z.p;
  return `<button data-s="vergleich"><span class="txt"><b>${v.laeden[1] && v.laeden[1].p === e.p ? 'Mehrere Läden sind gleich günstig' : LAEDEN[e.ks[0]].n + ' ist am günstigsten'}</b><small>${s >= 50 && z.n > 1 ? `Mit 2 Läden sparst du noch ${z.ca || e.ca ? 'ca. ' : ''}${euro(s)}` : 'Tippe für den ganzen Vergleich'}</small></span><span class="preis" style="font-size:20px">${e.ca ? 'ca. ' : ''}${euro(e.p)}</span></button>`;
}
const SEITE = {
  liste() {
    const eingabe = `<form class="such" data-f="neu"><input class="feld" id="neu" placeholder="Was brauchst du?" autocomplete="off" enterkeyhint="done" maxlength="60" aria-label="Artikel hinzufügen"><button type="button" class="rund" data-a="scan" aria-label="Barcode scannen">${ic('scan')}</button><button type="button" class="rund" data-a="katalog" aria-label="Aus Bildern auswählen">${ic('kacheln')}</button></form><div id="vor"></div>`;
    if (!D.liste.length) return eingabe + `<div class="leer"><div class="gross">🛒</div><b>Deine Liste ist leer</b>Tippe oben etwas ein oder wähle aus den Bildern aus.</div><button class="btn gelb" data-a="katalog">${ic('kacheln')}Artikel auswählen</button>`;
    const z = a => { const b = bester(a), ca = !b && schaetzung(a), e = a.w && WAREN[a.w];
      return `<div class="zeile ${a.ok ? 'weg' : ''}"><button data-a="ok" data-i="${a.id}" aria-label="${esc(nameVon(a))} abhaken"><span class="haken">${ic('ok')}</span></button><button class="txt" style="text-align:left" data-a="artikel" data-i="${a.id}"><b>${emoVon(a)} ${esc(nameVon(a))}</b><small>${a.ok ? '' : b ? `<span class="preis">${euro(b.p)}</span> bei ${LAEDEN[b.k].n}` : ca ? `ca. ${euro(ca)}` : 'Kein Preis bekannt'}${e && !a.ok ? ' · ' + groesse(e.m * a.q, e.e) : ''}</small></button>${a.ok ? '' : `<span class="menge"><button data-a="minus" data-i="${a.id}" aria-label="Weniger">−</button><span>${a.q}</span><button data-a="mehr" data-i="${a.id}" aria-label="Mehr">+</button></span>`}</div>`; };
    let h = eingabe; for (const [g, n] of [...Object.entries(GRUPPEN), ['', 'Sonstiges']]) { const l = offen().filter(a => (a.w ? WAREN[a.w].g : '') === g); if (l.length) h += `<h2>${n}</h2><div class="karte">${l.map(z).join('')}</div>`; }
    const f = D.liste.filter(a => a.ok); if (f.length) h += `<h2>Im Wagen</h2><div class="karte">${f.map(z).join('')}</div><button class="btn hell" data-a="aufraeumen">${ic('muell')}Abgehakte entfernen</button>`;
    return h + `<button class="btn hell" data-a="teilen">${ic('teil')}Liste teilen</button>`;
  },
  vergleich() {
    const l = D.liste; if (!l.length) return `<div class="leer"><div class="gross">🧾</div><b>Noch nichts zu vergleichen</b>Setz zuerst Artikel auf deine Liste.</div><button class="btn gelb" data-s="liste">Zur Liste</button>`;
    if (!D.laeden.length) return `<div class="leer"><b>Kein Laden ausgewählt</b>Unter „Mehr“ kannst du deine Läden einschalten.</div>`;
    if (!P.length) return `<div class="leer"><div class="gross">🧾</div><b>${laeuft ? 'Preise werden geladen' : 'Noch keine Preise'}</b>${laeuft ? 'Beim ersten Mal dauert das einen Moment.' : 'Dafür brauchst du kurz Internet.'}</div>${laeuft ? '' : `<button class="btn gelb" data-a="neu-laden">${ic('neu')}Preise laden</button>`}`;
    const v = vergleichen(l, D.laeden, opt()), m = v.mix[D.max], e = v.mix[1], teuer = v.laeden[v.laeden.length - 1];
    const bz = x => `<button class="bonz ${x.a.ok ? 'weg' : ''}" data-a="ok" data-i="${x.a.id}"><span class="haken">${ic('ok')}</span><span class="txt"><b>${esc(nameVon(x.a))}</b><small>${x.ca ? 'geschätzt, ' + (x.a.w ? groesse(WAREN[x.a.w].m * x.a.q, WAREN[x.a.w].e) : 'kein Preis bekannt') : `${x.st > 1 ? x.st + ' × ' : ''}${esc(produkt(x.x))}${x.x.m && !falten(x.x.n).match(/\d ?(g|kg|l|ml)\b/) ? ', ' + groesse(x.x.m, x.x.e) : ''}${!x.x.p || (D.app && x.x.x && x.x.x < x.x.p) ? ', nur mit App oder Karte' : ''}`}</small></span><span class="preis ${x.ca ? 'ca' : ''}"><span class="${x.x && x.x.a ? 'schild' : ''}">${x.ca ? 'ca. ' : ''}${euro(x.p)}</span></span></button>`;
    const spar = e.p - m.p, weg = teuer ? teuer.p - m.p : 0;
    return `<div class="wahl">${[1, 2, 3].map(n => `<button data-a="max" data-n="${n}" aria-pressed="${D.max === n}">${n === 1 ? '1 Laden' : 'Bis ' + n + ' Läden'}</button>`).join('')}</div>` + (v.anzahl ? `<div style="filter:drop-shadow(0 4px 8px #17213a26)"><div class="bon" style="filter:none"><div class="summe"><span>${m.ca ? 'Zusammen ca.' : 'Zusammen'}</span><b>${euro(m.p)}</b></div><small class="klein">${m.echt} von ${v.anzahl} Preisen ${m.echt === 1 ? 'ist' : 'sind'} echt${m.ca ? ', der Rest ist geschätzt' : ''}.</small>${spar > 0 ? `<div class="spar">${m.ca || e.ca ? 'ca. ' : ''}${euro(spar)} günstiger als alles bei ${LAEDEN[e.ks[0]].n}</div>` : D.max > 1 && m.n === 1 ? '<div class="klein">Mehr Läden bringen heute nichts.</div>' : ''}${m.ks.filter(k => m.je[k].length).map(k => `<hr><div class="kopf">${schild(k)}<span class="preis">${euro(m.je[k].reduce((s, x) => s + x.p, 0))}</span></div>${m.je[k].map(bz).join('')}`).join('')}</div></div>` : '') +
      (v.ohne.length ? `<div class="hin"><b>Ohne Preis:</b> ${v.ohne.map(a => esc(nameVon(a))).join(', ')}. Diese Artikel fehlen in der Rechnung.</div>` : '') +
      (v.anzahl ? `<h2>Alles in einem Laden</h2><div class="karte">${v.laeden.map((x, i) => `<button class="zeile rang ${i ? '' : 'erst'}" data-a="laden" data-k="${x.ks[0]}"><span class="txt">${schild(x.ks[0])}<small style="margin-top:4px">${x.echt} von ${v.anzahl} Preisen echt</small><div class="balken"><i style="width:${Math.round(x.p / teuer.p * 100)}%"></i></div></span><span class="preis ${x.ca ? 'ca' : ''}">${x.ca ? 'ca. ' : ''}${euro(x.p)}</span></button>`).join('')}</div>` : '') +
      (weg > 0 ? `<p class="klein" style="margin:10px 2px">Zum teuersten Laden sparst du ${m.ca || teuer.ca ? 'ca. ' : ''}${euro(weg)}. Gerechnet wird ohne Pfand.</p>` : '') + `<button class="btn hell" data-a="teilen">${ic('teil')}Einkaufsplan teilen</button>`;
  },
  preise: () => `<div class="such"><input class="feld" id="such" type="search" placeholder="Artikel oder Marke suchen" value="${esc(suche)}" autocomplete="off" aria-label="Preise suchen"><button class="rund" data-a="scan" aria-label="Barcode scannen">${ic('scan')}</button></div><div class="chips"><button class="chip" data-a="filter" data-k="" aria-pressed="${!filter}">Alle</button>${D.laeden.map(k => `<button class="chip" data-a="filter" data-k="${k}" aria-pressed="${filter === k}">${LAEDEN[k].n}</button>`).join('')}</div><div id="erg"></div>`,
  mehr() {
    const z = (a, i, t, u, r = '') => `<button class="zeile" data-a="${a}">${ic(i)}<span class="txt"><b>${t}</b><small>${u}</small></span>${r}</button>`, sch = (a, k, an, t, u) => `<button class="zeile" role="switch" aria-checked="${an}" data-a="${a}" data-k="${k}"><span class="txt">${t}<small>${u}</small></span><span class="schalt"></span></button>`;
    const U = {sued: 'Normalpreise und Angebote', nord: 'Angebote', penny: 'Angebote', kauf: 'Angebote', lidl: 'Teil des Sortiments, dazu gemeldete Preise', netto: 'Nur gemeldete Preise. Ein Kassenbon-Foto hilft hier am meisten.', edeka: D.edeka && !WEB ? esc(D.edeka.n) : 'Nur bundesweite Angebote', markt: WEB ? 'Hier geschätzt. Echte Angebote zeigt die Android-App.' : D.markt ? esc(D.markt.n) : 'Bitte Filiale wählen, sonst wird nur geschätzt'};
    return `<div class="karte">${z('bon', 'foto', 'Kassenbon fotografieren', 'Echte Preise aus deinem Einkauf merken')}${z('eigene', 'bon', 'Meine Preise', D.eigene.length ? D.eigene.length + ' gemerkt' : 'Noch keine')}${WEB ? '' : z('alarme', 'glocke', 'Preisalarm', D.alarm.length ? D.alarm.length + ' Artikel beobachtet' : 'Bescheid bekommen, wenn etwas im Angebot ist')}</div>
    <h2>Meine Läden</h2><div class="karte">${Object.keys(LAEDEN).map(k => sch('laden-an', k, D.laeden.includes(k), schild(k), U[k])).join('')}</div>
    ${WEB ? '' : `<div class="karte" style="margin-top:12px">${z('filiale-edeka', 'lupe', 'Edeka-Filiale wählen', 'Dann siehst du alle Angebote deiner Filiale')}${z('filiale-markt', 'lupe', 'Marktkauf-Filiale wählen', 'Nötig für echte Marktkauf-Preise')}</div>`}
    <h2>Rechnen</h2><div class="karte">${sch('app', '', D.app, '<b>App- und Kartenpreise mitrechnen</b>', 'Preise, die nur mit Penny App, Edeka App oder Kaufland Card gelten')}</div>
    <h2>Aussehen</h2><div class="wahl">${[['auto', 'Wie Handy'], ['hell', 'Hell'], ['dunkel', 'Dunkel']].map(([d, t]) => `<button data-a="design" data-k="${d}" aria-pressed="${D.design === d}">${t}</button>`).join('')}</div>
    <h2>Daten</h2><div class="karte">${z('neu-laden', 'neu', 'Preise neu laden', quellenText())}${z('sichern', 'teil', 'Sicherung speichern', 'Liste, eigene Preise und Einstellungen')}<label class="zeile">${ic('neu')}<span class="txt"><b>Sicherung einlesen</b><small>Ersetzt die jetzigen Daten</small></span><input type="file" id="zurueck" accept=".json,application/json" hidden></label>${WEB ? `<a class="zeile" style="color:inherit;text-decoration:none" href="https://github.com/xJustSmileee/JustCart/releases/latest" target="_blank" rel="noopener">${ic('teil')}<span class="txt"><b>Android-App laden</b><small>Mit Preisalarm und deiner Edeka- oder Marktkauf-Filiale. Webapp-Version ${VERSION}</small></span></a>` : z('update', 'neu', 'Nach App-Update suchen', 'Version ' + VERSION)}</div>
    <div class="hin">Preise können je Filiale abweichen. Fehlende Preise schätzt JustCart aus den Normalpreisen der anderen Läden und zeigt sie mit „ca.“ an.</div><p class="klein">Quellen: Angebotsseiten von Penny, ALDI Nord, ALDI Süd, Kaufland, Lidl und Edeka. Gemeldete Preise: Open Prices von Open Food Facts, Lizenz ODbL. JustCart gehört zu keinem dieser Läden.</p>`;
  }
};
const quellenText = () => { const f = Object.keys(status).filter(noetig); return laeuft ? 'Wird gerade geladen …' : f.length ? 'Nicht erreichbar: ' + f.map(q => q === 'offen' ? 'gemeldete Preise' : LAEDEN[q].n).join(', ') : `${P.length.toLocaleString('de-DE')} Preise geladen`; };

/* ---------- Preise suchen ---------- */
const kategorieFrei = x => !/weco|feuerwerk|rakete|batterie|parkside|cleanmaxx|staubsaug|wischmop|dampfrein|socken|hose|jacke|shirt|pullover|spielzeug|matratze|pfanne$/.test(x.f);
function karteX(x) { const p = zuzahlen(x, D.app) || x.x, app = !x.p || (D.app && x.x && x.x < x.p); return `<button class="zeile" data-a="produkt" data-x="${P.indexOf(x)}"><span class="txt"><b>${esc(produkt(x))}</b><small>${schild(x.k)} ${[groesse(x.m, x.e), app ? 'nur mit App oder Karte' : '', x.a ? (x.v > heute() ? 'ab ' + datum(x.v) : x.t ? 'bis ' + datum(x.t) : 'Angebot') : x.d ? 'gemeldet am ' + datum(x.d) : ''].filter(Boolean).join(' · ')}</small></span><span class="preis"><span class="${x.a ? 'schild' : ''}">${euro(p)}</span>${x.s ? `<small style="text-decoration:line-through;font-weight:400">${euro(x.s)}</small>` : ''}</span></button>`; }
function ergebnis() {
  const e = $('#erg'); if (!e) return; const tag = heute(), da = x => (filter ? x.k === filter : D.laeden.includes(x.k)) && (!x.t || x.t >= tag);
  if (!suche.trim()) {
    const l = P.filter(x => da(x) && x.a && x.s && (!x.v || x.v <= tag) && kategorieFrei(x)).map(x => [1 - (x.p || x.x) / x.s, x]).sort((a, b) => b[0] - a[0]), je = {}, aus = [];
    for (const [r, x] of l) { je[x.k] = (je[x.k] || 0) + 1; if (filter || je[x.k] <= 8) aus.push(x); if (aus.length >= 40) break; }
    e.innerHTML = aus.length ? `<h2>Stark reduziert</h2><div class="karte">${aus.map(karteX).join('')}</div>` : `<div class="leer"><b>${P.length ? 'Gerade keine Angebote mit altem Preis' : laeuft ? 'Preise werden geladen' : 'Noch keine Preise'}</b>${P.length ? 'Such oben nach einem Artikel.' : 'Dafür brauchst du kurz Internet.'}</div>`; return;
  }
  const f = falten(suche), w = Object.values(WAREN).filter(w => falten(w.n).includes(f)).slice(0, 4);
  const l = textSuche(suche, P.filter(da)).sort((a, b) => (a.p || a.x) - (b.p || b.x));
  e.innerHTML = (w.length ? `<h2>Preisvergleich</h2><div class="karte">${w.map(w => { const b = bester({w: w.id, q: 1}); return `<button class="zeile" data-a="ware" data-w="${w.id}"><span class="emo">${w.i}</span><span class="txt"><b>${w.n}</b><small>${groesse(w.m, w.e)}${b ? ' · am günstigsten bei ' + LAEDEN[b.k].n : ''}</small></span>${b ? `<span class="preis">${euro(b.p)}</span>` : ''}</button>`; }).join('')}</div>` : '') + (l.length ? `<h2>${l.length} ${l.length === 1 ? 'Treffer' : 'Treffer, günstigste zuerst'}</h2><div class="karte">${l.slice(0, 80).map(karteX).join('')}</div>` : w.length ? '' : `<div class="leer"><b>Nichts gefunden</b>Versuch es mit einem kürzeren Wort.</div>`);
}

/* ---------- Fenster ---------- */
let raus = null; // wird beim Schließen aufgerufen (Kamera aus)
function blatt(titel, innen, voll) { const neu = !$('.blatt'), o = $('.innen'); const s = o ? o.scrollTop : 0; $('#ov').innerHTML = `<div class="blatt ${voll ? 'voll' : ''}" role="dialog" aria-modal="true" aria-label="${esc(titel)}" ${neu ? '' : 'style="animation:none"'}><div class="oben"><span>${esc(titel)}</span><button class="zu" data-a="zu" aria-label="Schließen">${ic('zu')}</button></div><div class="innen">${innen}</div></div>`; return s; }
function zu() { if (raus) { raus(); raus = null; } blattMalen = null; $('#ov').innerHTML = ''; malen(); }
const zeigen = f => { if (raus) { raus(); raus = null; } blattMalen = null; $('#ov').innerHTML = ''; blattMalen = f; f(); };
const nochmal = () => { if (blattMalen) { const o = $('.innen'), s = o ? o.scrollTop : 0; blattMalen(); const n = $('.innen'); if (n) n.scrollTop = s; } };
function fragen(titel, text, knopf, ja) { zeigen(() => blatt(titel, `<p>${esc(text)}</p><button class="btn" data-a="ja">${esc(knopf)}</button><button class="btn hell" data-a="zu">Abbrechen</button>`)); $('[data-a=ja]').onclick = e => { e.stopPropagation(); zu(); ja(); }; }

function hinzu(a, still) {
  const da = D.liste.find(x => !x.ok && gleicherArtikel(x, a)); if (da) da.q = Math.min(99, da.q + 1); else D.liste.push({id: Date.now() + Math.random(), q: 1, ...a});
  if (a.w) D.oft[a.w] = (D.oft[a.w] || 0) + 1; sichern(); if (!still) melden(nameVon(a) + ' steht auf der Liste');
}
/** Eingetippten Text einer Ware zuordnen: „Milch“ -> Milch, „Kerrygold“ bleibt Text */
const wareZu = t => { const f = falten(t); return Object.values(WAREN).find(w => { const n = falten(w.n), k = n.replace(/ \(?[^ ]*\)?$/, ''); return n === f || falten(w.n.replace(/\s*\(.*\)/, '')) === f || w.id === f || (w.n + '').split(/ \/ | & /).some(s => falten(s.replace(/\s*\(.*\)/, '')) === f) || (k === f && f.length > 3); }); };
function eintippen(t) {
  t = t.trim(); if (!t) return; for (let s of t.split(/\s*[,;\n]\s*/)) { const m = s.match(/^(\d{1,2})\s*[x×]?\s+(.+)$/), q = m ? Math.max(1, +m[1]) : 1; if (m) s = m[2]; if (!s) continue; const w = wareZu(s); hinzu(w ? {w: w.id, q} : {t: s.slice(0, 60), q}, true); }
}
const katalog = () => blatt('Artikel auswählen', `<input class="feld" id="kat" type="search" placeholder="Suchen" autocomplete="off" aria-label="Katalog durchsuchen"><div id="katl">${katListe('')}</div><button class="btn" data-a="zu" style="position:sticky;bottom:0">Fertig</button>`, true);
function katListe(f) {
  const k = w => { const a = D.liste.find(x => !x.ok && x.w === w.id); return `<button class="kachel" data-a="kachel" data-w="${w.id}" aria-pressed="${!!a}"><i>${w.i}</i>${esc(w.n)}${a ? `<em>${a.q}</em>` : ''}</button>`; }, l = Object.values(WAREN).filter(w => !f || falten(w.n).includes(falten(f)));
  const oft = f ? [] : Object.entries(D.oft).filter(([i, n]) => n > 1 && WAREN[i]).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([i]) => WAREN[i]);
  return (oft.length ? `<h2>Kaufst du oft</h2><div class="kacheln">${oft.map(k).join('')}</div>` : '') + (Object.entries(GRUPPEN).map(([g, n]) => { const x = l.filter(w => w.g === g); return x.length ? `<h2>${n}</h2><div class="kacheln">${x.map(k).join('')}</div>` : ''; }).join('') || `<div class="leer"><b>Nicht im Katalog</b>Du kannst es auf der Liste einfach eintippen.</div>`);
}
/** Preise eines Artikels in allen eigenen Läden */
function artikel(a) {
  const o = opt(), r = D.laeden.map(k => ({k, b: besterPreis(a, k, o), l: preiseIn(a, k, o)})).sort((x, y) => (x.b ? x.b.p + (x.b.ca ? .5 : 0) : 1e9) - (y.b ? y.b.p + (y.b.ca ? .5 : 0) : 1e9)), auf = D.liste.find(x => !x.ok && gleicherArtikel(x, a)), al = D.alarm.some(x => gleicherArtikel(x, a));
  const bald = treffer(a).filter(x => x.v > o.tag && D.laeden.includes(x.k) && zuzahlen(x, o.app)).sort((x, y) => x.p - y.p).slice(0, 3), erst = r.findIndex(x => x.b && !x.b.ca);
  blatt(nameVon(a), `<p class="klein">${a.w ? 'Für ' + groesse(WAREN[a.w].m * a.q, WAREN[a.w].e) : a.q > 1 ? a.q + ' Packungen' : ''}</p><div class="karte" style="margin-top:8px">${r.map(({k, b}, i) => { const x = b && !b.ca && b.x, st = b && b.stattdessen; return `<div class="zeile"><span class="txt">${schild(k)} ${i === erst ? '<span class="spar klein" style="display:inline">am günstigsten</span>' : ''}<small style="margin-top:4px">${x ? `${b.st > 1 ? b.st + ' × ' : ''}${esc(produkt(x))}${x.m && !falten(x.n).match(/\d ?(g|kg|l|ml)\b/) ? ', ' + groesse(x.m, x.e) : ''}<br>${x.eigen ? 'Dein Preis vom ' + datum(x.d) : x.d ? 'Gemeldet am ' + datum(x.d) : x.a ? 'Angebot' + (x.t ? ' bis ' + datum(x.t) : '') : 'Normalpreis'}${!x.p || (D.app && x.x && x.x < x.p) ? ', nur mit App oder Karte' : ''}` : st ? `Geschätzt. Im Angebot: ${esc(produkt(st.x))} für ${euro(st.p)}` : b ? 'Geschätzt' : 'Kein Preis bekannt'}</small></span><span class="preis ${b && b.ca ? 'ca' : ''}"><span class="${x && x.a ? 'schild' : ''}">${b ? (b.ca ? 'ca. ' : '') + euro(b.p) : '–'}</span></span></div>`; }).join('')}</div>
  ${bald.length ? `<h2>Bald im Angebot</h2><div class="karte">${bald.map(karteX).join('')}</div>` : ''}
  <button class="btn gelb" data-a="drauf">${ic('plus')}${auf ? 'Noch einmal auf die Liste (' + auf.q + ' drauf)' : 'Auf die Liste'}</button>${WEB ? '' : `<button class="btn hell" data-a="alarm-um">${ic('glocke')}${al ? 'Preisalarm ausschalten' : 'Bei Angebot Bescheid sagen'}</button>`}<button class="btn hell" data-a="preis-neu">${ic('bon')}Preis selbst eintragen</button>${auf ? `<button class="btn hell rot" data-a="weg">${ic('muell')}Von der Liste nehmen</button>` : ''}`); jetzt = a;
}
let jetzt = null;
function preisNeu(a) { jetzt = a; blatt('Preis eintragen', `<p>${esc(nameVon(a))}</p><label class="klein" for="pk">Laden</label><select class="feld" id="pk">${D.laeden.map(k => `<option value="${k}">${LAEDEN[k].n}</option>`).join('')}</select><label class="klein" for="pp">Preis pro Packung in Euro</label><input class="feld" id="pp" inputmode="decimal" placeholder="1,29">${a.w && WAREN[a.w].e !== 'st' ? `<label class="klein" for="pm">Inhalt der Packung in ${WAREN[a.w].e}</label><input class="feld" id="pm" inputmode="numeric" value="${WAREN[a.w].m}">` : ''}<button class="btn" data-a="preis-ok">Speichern</button>`); }
const eigenerPreis = e => { D.eigene = D.eigene.filter(x => !(x.k === e.k && gleicherArtikel(x, e) && x.n === e.n)); D.eigene.unshift({d: heute(), b: '', ...e}); D.eigene.length = Math.min(D.eigene.length, 1500); };
const eigeneListe = () => blatt('Meine Preise', D.eigene.length ? `<div class="karte">${D.eigene.map((e, i) => `<div class="zeile"><span class="txt"><b>${esc(e.n)}</b><small>${schild(e.k)} vom ${datum(e.d)}</small></span><span class="preis">${euro(e.p)}</span><button class="zu" data-a="eigen-weg" data-i="${i}" aria-label="Löschen">${ic('muell')}</button></div>`).join('')}</div>` : `<div class="leer"><b>Noch keine eigenen Preise</b>Fotografiere einen Kassenbon oder trag bei einem Artikel einen Preis ein.</div>`);
const alarme = () => blatt('Preisalarm', `<p class="klein">JustCart prüft etwa einmal am Tag die Angebote und meldet sich, wenn einer dieser Artikel in deinen Läden reduziert ist.</p>${D.alarm.length ? `<div class="karte" style="margin-top:12px">${D.alarm.map((a, i) => { const b = bester(a); return `<div class="zeile"><span class="emo">${emoVon(a)}</span><span class="txt"><b>${esc(nameVon(a))}</b><small>${b ? `gerade ${euro(b.p)} bei ${LAEDEN[b.k].n}` : 'Gerade kein Preis bekannt'}</small></span><button class="zu" data-a="alarm-weg" data-i="${i}" aria-label="Löschen">${ic('muell')}</button></div>`; }).join('')}</div>` : `<div class="leer"><b>Noch kein Alarm</b>Öffne einen Artikel und tippe auf „Bei Angebot Bescheid sagen“.</div>`}`);
function alarmStellen() { if (N) { N.alarm(D.alarm.length > 0); if (D.alarm.length) N.erlaubnis(); } }

/* ---------- Filiale wählen ---------- */
let fil = null;
const filialeWahl = () => blatt(fil.k === 'markt' ? 'Marktkauf-Filiale' : 'Edeka-Filiale', fil.lade ? '<div class="leer"><b>Einen Moment …</b></div>' : fil.fehler ? `<div class="leer"><b>Das hat nicht geklappt</b>Prüf dein Internet und versuch es noch einmal.</div>` : fil.l ? `<button class="btn hell" data-a="fil-zurueck" style="margin:0 0 12px">Andere Stadt</button>${fil.l.length ? `<div class="karte">${fil.l.map((f, i) => `<button class="zeile" data-a="fil-ok" data-i="${i}"><span class="txt"><b>${esc(f.n)}</b><small>${esc(f.o)}</small></span></button>`).join('')}</div>` : `<div class="leer"><b>Hier steht kein ${fil.k === 'markt' ? 'Marktkauf' : 'Edeka'}</b>Schau in einer größeren Stadt in der Nähe oder gib die Nummer ein.</div>`}` : `<input class="feld" id="stadt" type="search" placeholder="Stadt suchen" autocomplete="off" value="${esc(fil.f)}" aria-label="Stadt suchen"><div id="staedte" style="margin-top:12px">${staedte()}</div><h2>Deine Stadt fehlt?</h2><p class="klein">Öffne edeka.de/maerkte im Browser und such deine Filiale. In der Adresse steht eine Nummer, zum Beispiel 071236. Die trägst du hier ein.</p><form class="such" data-f="filnr" style="margin-top:8px"><input class="feld" id="filnr" inputmode="numeric" placeholder="Nummer" maxlength="8"><button class="btn" style="margin:0;width:auto">OK</button></form>`, true);
const staedte = () => { const f = falten(fil.f), l = fil.s.filter(s => !f || s.replace(/-/g, ' ').includes(f)); return l.length ? `<div class="karte">${l.slice(0, 200).map(s => `<button class="zeile" data-a="stadt" data-k="${s}"><b style="text-transform:capitalize">${s.replace(/-/g, ' ')}</b></button>`).join('')}</div>` : '<p class="klein">Nicht dabei.</p>'; };
async function filialeStart(k) { const ich = fil = {k, s: [], f: '', lade: true}; zeigen(filialeWahl); try { ich.s = staedteLesen(await holen('https://www.edeka.de/maerkte/ballungsgebiete/')); if (!ich.s.length) throw 0; } catch (e) { ich.fehler = true; } ich.lade = false; if (fil === ich && blattMalen === filialeWahl) filialeWahl(); }
async function filialeStadt(s) { const ich = fil; ich.lade = true; filialeWahl(); try { const l = filialenLesen(await holen('https://www.edeka.de/maerkte/ballungsgebiete/' + s + '/')); ich.l = l.filter(f => /marktkauf/i.test(f.n) === (ich.k === 'markt')); } catch (e) { ich.fehler = true; } ich.lade = false; if (fil === ich && blattMalen === filialeWahl) filialeWahl(); }
function filialeOk(f) { D[fil.k] = f; if (!D.laeden.includes(fil.k)) D.laeden.push(fil.k); sichern(); zu(); melden(f.n + ' gespeichert'); aktualisieren(); }

/* ---------- Barcode ---------- */
async function scannen() {
  zeigen(() => blatt('Barcode scannen', `<div class="kamera"><video id="vid" playsinline muted autoplay></video></div><p class="klein" style="margin-top:12px;text-align:center">Halte den Strichcode in den gelben Rahmen.</p><form class="such" data-f="code" style="margin-top:12px"><input class="feld" id="code" inputmode="numeric" placeholder="Oder Nummer eintippen" maxlength="14"><button class="btn" style="margin:0;width:auto">OK</button></form>`)); blattMalen = null;
  let strom = null, an = true; raus = () => { an = false; if (strom) strom.getTracks().forEach(t => t.stop()); };
  try {
    if (!window.ZXing) await skript('zxing/zxing.js');
    strom = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment', width: {ideal: 1920}, height: {ideal: 1080}}, audio: false}); if (!an) { strom.getTracks().forEach(t => t.stop()); return; }
    const v = $('#vid'); v.srcObject = strom; await v.play(); const c = document.createElement('canvas'), x = c.getContext('2d', {willReadFrequently: true}), F = ZXing.BarcodeFormat, h = new Map([[ZXing.DecodeHintType.POSSIBLE_FORMATS, [F.EAN_13, F.EAN_8, F.UPC_A]], [ZXing.DecodeHintType.TRY_HARDER, true]]), leser = new ZXing.MultiFormatReader(); leser.setHints(h); let vor = '';
    while (an) {
      if (v.videoWidth) {
        const b = v.videoWidth, g = v.videoHeight, w = Math.min(1280, b), k = w / b, hh = Math.round(g * .5); c.width = w; c.height = Math.round(hh * k); x.drawImage(v, 0, (g - hh) / 2, b, hh, 0, 0, c.width, c.height); let t = '';
        try { t = leser.decodeWithState(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(c)))).getText(); } catch (e) { /* kein Code im Bild */ }
        if (t && t === vor) { if (navigator.vibrate) navigator.vibrate(60); return gescannt(t); } vor = t; // zweimal gleich gelesen = sicher
      }
      await new Promise(r => setTimeout(r, 110));
    }
  } catch (e) { if (!an) return; const k = $('.kamera'); if (k) k.outerHTML = `<div class="leer"><b>Die Kamera geht nicht auf</b>${/NotAllowed|Permission/.test(e.name) ? 'Erlaube JustCart die Kamera in den Handy-Einstellungen.' : 'Du kannst die Nummer unter dem Strichcode eintippen.'}</div>`; }
}
async function gescannt(c) {
  zeigen(() => blatt('Artikel wird gesucht', '<div class="leer"><b>Einen Moment …</b></div>')); const ich = blattMalen; blattMalen = null; const b = $('.blatt');
  let n = '', x = P.find(x => x.c === c); if (x) n = produkt(x);
  if (!n) try { const p = JSON.parse(await holen(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=product_name,product_name_de,brands`)).product || {}; n = [String(p.brands || '').split(',')[0].trim(), p.product_name_de || p.product_name].filter(Boolean).join(' '); } catch (e) { /* unbekannt */ }
  if ($('.blatt') !== b) return; const w = n && wareRaten(n);
  zeigen(() => blatt(n || 'Unbekannter Artikel', `<p class="klein">Barcode ${esc(c)}</p>${n ? '' : '<label class="klein" for="cn">Wie heißt der Artikel?</label><input class="feld" id="cn" maxlength="60" placeholder="Name">'}<button class="btn gelb" data-a="code-genau">${n ? 'Genau dieses Produkt vergleichen' : 'Weiter'}</button>${w ? `<button class="btn hell" data-a="ware" data-w="${w}">${WAREN[w].i} ${esc(WAREN[w].n)} allgemein vergleichen</button>` : ''}`)); blattMalen = null; codeJetzt = {c, n};
}
let codeJetzt = null;

/* ---------- Kassenbon ---------- */
let B = null;
function bonStart() { zeigen(() => blatt('Kassenbon', `<p>Leg den Bon glatt auf einen dunklen Untergrund und fotografiere ihn gerade von oben. Lange Bons kannst du in zwei Teilen aufnehmen.</p><label class="btn gelb">${ic('foto')}Foto machen<input type="file" id="bonf" accept="image/*" capture="environment" hidden></label><label class="btn hell">Foto aus der Galerie<input type="file" id="bong" accept="image/*" hidden></label><p class="klein" style="margin-top:12px">Das Foto bleibt auf deinem Handy und wird nach dem Lesen gelöscht, außer du hast es aus der Galerie gewählt.</p>`)); blattMalen = null; }
async function bonDatei(f) {
  zeigen(() => blatt('Kassenbon', `<p>Ich lese den Bon …</p><div id="lade2" style="height:8px;border-radius:4px;background:var(--linie);margin-top:12px;overflow:hidden"><i style="display:block;height:100%;width:4%;background:var(--gruen)"></i></div><p class="klein" style="margin-top:10px">Das dauert meist unter einer Minute.</p>`)); blattMalen = null; const b = $('.blatt'); if (N) N.wach(true);
  try { const r = await bonLesen(f, p => { const i = $('#lade2 i'); if (i) i.style.width = Math.max(4, p * 100) + '%'; }); if ($('.blatt') !== b) return; if (!r.l.length) throw new Error('leer'); B = {k: r.k === 'aldi' ? (D.laeden.includes('nord') && !D.laeden.includes('sued') ? 'nord' : 'sued') : r.k, l: r.l.map(x => ({...x, an: !x.f}))}; zeigen(bonPruefen); }
  catch (e) { console.warn('Bon: ' + e); if ($('.blatt') !== b) return; bonStart(); melden(e.message === 'leer' ? 'Keine Preise erkannt. Versuch ein helleres, gerades Foto.' : e.message === 'bild' ? 'Dieses Bild kann ich nicht öffnen.' : 'Das Lesen hat nicht geklappt.'); } finally { if (N) { N.wach(false); N.fotoWeg(); } }
}
const bonPruefen = () => blatt('Stimmt das?', `<label class="klein" for="bk">Laden</label><select class="feld" id="bk"><option value="">Bitte wählen</option>${Object.entries(LAEDEN).map(([k, l]) => `<option value="${k}" ${B.k === k ? 'selected' : ''}>${l.n}</option>`).join('')}</select><p class="klein" style="margin:12px 2px">Korrigiere falsche Preise und nimm den Haken weg, wenn etwas nicht passt. Mit einer Warengruppe fließt der Preis in den Vergleich ein.</p><div class="karte">${B.l.map((x, i) => `<div class="zeile ${x.an ? 'weg' : ''}" style="align-items:flex-start"><button data-a="bon-an" data-i="${i}" aria-label="Übernehmen"><span class="haken">${ic('ok')}</span></button><span class="txt"><input class="feld" data-b="n" data-i="${i}" value="${esc(x.n)}" maxlength="60" aria-label="Name" style="padding:9px">${x.f ? '<small style="color:var(--gelbt,#d99a00);display:block;margin-top:5px">Preis wirkt falsch gelesen. Bitte prüfen und dann anhaken.</small>' : ''}<span style="display:flex;gap:6px;margin-top:6px"><select class="feld" data-b="w" data-i="${i}" aria-label="Ware" style="padding:9px"><option value="">Nur dieser Name</option>${Object.values(WAREN).map(w => `<option value="${w.id}" ${x.w === w.id ? 'selected' : ''}>${w.i} ${esc(w.n)}</option>`).join('')}</select><input class="feld" data-b="p" data-i="${i}" inputmode="decimal" value="${(x.p / 100).toFixed(2).replace('.', ',')}" aria-label="Preis" style="padding:9px;width:84px;flex:none;font-family:var(--zahl)"></span>${x.kg ? '<small>Preis pro Kilo</small>' : ''}</span></div>`).join('')}</div><button class="btn" data-a="bon-ok">Preise merken</button>`, true);

/* ---------- Teilen, Start ---------- */
function teilText() {
  if (S !== 'vergleich') return 'Einkaufsliste\n' + offen().map(a => `☐ ${a.q > 1 ? a.q + ' × ' : ''}${nameVon(a)}`).join('\n');
  const m = vergleichen(offen(), D.laeden, opt()).mix[D.max]; if (!m) return ''; return `Einkaufsplan (${m.ca ? 'ca. ' : ''}${euro(m.p)})` + m.ks.filter(k => m.je[k].length).map(k => `\n\n${LAEDEN[k].n}\n` + m.je[k].map(x => `☐ ${x.a.q > 1 ? x.a.q + ' × ' : ''}${nameVon(x.a)} ${x.ca ? 'ca. ' : ''}${euro(x.p)}`).join('\n')).join('');
}
const willkommen = () => { blatt('Willkommen bei JustCart', `<p>Schreib deine Einkaufsliste, und JustCart rechnet aus, wo der ganze Einkauf am wenigsten kostet.</p><h2>Welche Läden gibt es bei dir?</h2><div class="karte">${Object.keys(LAEDEN).map(k => `<button class="zeile" role="switch" aria-checked="${D.laeden.includes(k)}" data-a="laden-an" data-k="${k}"><span class="txt">${schild(k)}</span><span class="schalt"></span></button>`).join('')}</div><button class="btn gelb" data-a="los">Los geht’s</button>`); $('.blatt .zu').hidden = true; };
function design() { const d = D.design === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dunkel' : 'hell') : D.design; document.documentElement.dataset.d = d; if (N) N.farbe(d === 'dunkel' ? '#10162A' : '#E9EDF2', d !== 'dunkel'); }

const TUN = {
  zu, scan: scannen, katalog: () => zeigen(katalog), bon: bonStart, eigene: () => zeigen(eigeneListe), alarme: () => zeigen(alarme),
  ok: d => { const a = D.liste.find(a => a.id == d.i); if (a) { a.ok = !a.ok; sichern(); malen(); } }, mehr: d => { const a = D.liste.find(a => a.id == d.i); a.q = Math.min(99, a.q + 1); sichern(); malen(); },
  minus: d => { const a = D.liste.find(a => a.id == d.i); if (a.q > 1) a.q--; else D.liste = D.liste.filter(x => x !== a); sichern(); malen(); },
  aufraeumen: () => { D.liste = D.liste.filter(a => !a.ok); sichern(); malen(); }, artikel: d => { const a = D.liste.find(a => a.id == d.i); zeigen(() => artikel(a)); }, ware: d => zeigen(() => artikel({w: d.w, q: 1})),
  produkt: d => { const x = P[d.x]; if (x) { const a = {t: produkt(x).slice(0, 60), c: x.c || undefined, q: 1}; zeigen(() => artikel(a)); } },
  kachel: d => { hinzu({w: d.w}, true); $('#katl').innerHTML = katListe($('#kat').value); }, max: d => { D.max = +d.n; sichern(); malen(); }, filter: d => { filter = d.k; malen(); },
  laden: d => { const v = vergleichen(D.liste, [d.k], opt()).mix[1]; zeigen(() => blatt('Alles bei ' + LAEDEN[d.k].n, `<div class="karte">${v.je[d.k].map(x => `<div class="zeile"><span class="txt"><b>${esc(nameVon(x.a))}</b><small>${x.ca ? 'geschätzt' + (x.stattdessen ? `, im Angebot: ${esc(produkt(x.stattdessen.x))} für ${euro(x.stattdessen.p)}` : '') : (x.st > 1 ? x.st + ' × ' : '') + esc(produkt(x.x))}</small></span><span class="preis ${x.ca ? 'ca' : ''}">${x.ca ? 'ca. ' : ''}${euro(x.p)}</span></div>`).join('')}</div><p class="preis" style="font-size:22px;margin-top:14px">${v.ca ? 'ca. ' : ''}${euro(v.p)}</p>`)); },
  'laden-an': d => { D.laeden = D.laeden.includes(d.k) ? D.laeden.filter(k => k !== d.k) : [...D.laeden, d.k]; if (filter === d.k) filter = ''; sichern(); malen(); nochmal(); if (D.start) aktualisieren(); }, app: () => { D.app = !D.app; sichern(); malen(); }, design: d => { D.design = d.k; sichern(); design(); malen(); },
  drauf: () => { hinzu({...jetzt, ok: undefined, q: 1, id: Date.now() + Math.random()}); nochmal(); }, weg: () => { D.liste = D.liste.filter(a => a.ok || !gleicherArtikel(a, jetzt)); sichern(); zu(); },
  'alarm-um': () => { const da = D.alarm.some(a => gleicherArtikel(a, jetzt)); D.alarm = da ? D.alarm.filter(a => !gleicherArtikel(a, jetzt)) : [...D.alarm, jetzt.w ? {w: jetzt.w, q: 1} : {t: jetzt.t, c: jetzt.c, q: 1}]; if (!da) lager.schreib('gemeldet', JSON.stringify((json(lager.lies('gemeldet')) || []).filter(x => !String(x).startsWith(nameVon(jetzt) + '|')))); sichern(); alarmStellen(); melden(da ? 'Preisalarm ist aus' : 'Ich melde mich, sobald es im Angebot ist'); nochmal(); }, 'alarm-weg': d => { D.alarm.splice(d.i, 1); sichern(); alarmStellen(); nochmal(); },
  'preis-neu': () => { const a = jetzt; zeigen(() => preisNeu(a)); blattMalen = null; }, 'preis-ok': () => { const p = cent($('#pp').value), a = jetzt, m = $('#pm'); if (!p || p > 100000) return melden('Bitte einen Preis eintragen, zum Beispiel 1,29'); eigenerPreis({k: $('#pk').value, w: a.w, t: a.w ? undefined : a.t, c: a.c, n: nameVon(a), p, m: m ? Math.round(zahl(m.value)) || 0 : 0, e: m ? WAREN[a.w].e : ''}); sichern(); melden('Preis gemerkt'); zeigen(() => artikel(a)); }, 'eigen-weg': d => { D.eigene.splice(d.i, 1); sichern(); nochmal(); },
  'filiale-edeka': () => filialeStart('edeka'), 'filiale-markt': () => filialeStart('markt'), stadt: d => filialeStadt(d.k), 'fil-zurueck': () => { fil.l = null; filialeWahl(); }, 'fil-ok': d => filialeOk(fil.l[d.i]),
  'code-genau': () => { const n = codeJetzt.n || ($('#cn') ? $('#cn').value.trim() : ''); if (!n) return melden('Bitte einen Namen eintragen'); zeigen(() => artikel({t: n.slice(0, 60), c: codeJetzt.c, q: 1})); },
  'bon-an': d => { B.l[d.i].an = !B.l[d.i].an; nochmal(); }, 'bon-ok': () => { if (!B.k) return melden('Bitte den Laden auswählen'); const l = B.l.filter(x => x.an && x.p > 0 && x.n.trim()); if (!l.length) return melden('Es ist nichts ausgewählt'); l.reverse().forEach(x => eigenerPreis({k: B.k, w: x.w || undefined, t: x.w ? undefined : x.n, n: x.n, p: x.p, m: x.kg ? 1000 : 0, e: x.kg ? 'g' : ''})); sichern(); zu(); melden(l.length + (l.length === 1 ? ' Preis' : ' Preise') + ' gemerkt'); },
  teilen: async () => { const t = teilText(); if (!offen().length || !t) return melden('Es ist alles abgehakt'); if (N) N.teilen(t); else if (navigator.share) navigator.share({text: t}).catch(() => {}); else { await navigator.clipboard.writeText(t); melden('Kopiert'); } },
  'neu-laden': () => { if (laeuft) return melden('Läuft schon'); aktualisieren(true); malen(); }, sichern: () => { const n = `JustCart-${heute()}.json`, t = JSON.stringify(D); if (N) melden(N.sichern(n, t) ? 'Gespeichert unter Dokumente/JustCart' : 'Speichern hat nicht geklappt'); else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t])); a.download = n; a.click(); } },
  update: () => { if (N) { melden('Ich schaue nach …'); N.updateSuchen(); } else melden('Updates gibt es nur in der App'); }, los: () => { D.start = true; sichern(); $('#ov').innerHTML = ''; blattMalen = null; malen(); aktualisieren(); if (!WEB && (D.laeden.includes('markt') || D.laeden.includes('edeka'))) melden('Tipp: Unter „Mehr“ kannst du deine Edeka- und Marktkauf-Filiale wählen'); }
};
document.addEventListener('click', e => { if (e.target.id === 'ov' && D.start) return zu(); const b = e.target.closest('[data-a],[data-s]'); if (!b) return; if (b.dataset.s) return gehe(b.dataset.s); const f = TUN[b.dataset.a]; if (f) f(b.dataset); });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.f; if (f === 'neu') { eintippen($('#neu').value); malen(); $('#neu').focus(); } else if (f === 'code') { const c = $('#code').value.replace(/\D/g, ''); if (!/^\d{8}$|^\d{12,14}$/.test(c)) return melden('Ein Barcode hat 8 oder 13 Ziffern'); if (raus) { raus(); raus = null; } gescannt(c); } else if (f === 'filnr') { const n = $('#filnr').value.trim(); if (!/^\d{4,8}$/.test(n)) return melden('Die Nummer hat meist 6 Ziffern'); filialeOk({id: n, n: (fil.k === 'markt' ? 'Marktkauf' : 'Edeka') + ' Nr. ' + n, o: ''}); } });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'such') { suche = t.value; ergebnis(); } else if (t.id === 'kat') $('#katl').innerHTML = katListe(t.value); else if (t.id === 'stadt') { fil.f = t.value; $('#staedte').innerHTML = staedte(); } else if (t.id === 'neu') { const f = falten(t.value), l = f.length > 1 ? Object.values(WAREN).filter(w => falten(w.n).split(/[ /(-]+/).some(s => s.startsWith(f))).slice(0, 6) : []; $('#vor').innerHTML = l.length ? `<div class="chips">${l.map(w => `<button class="chip" data-a="vor" data-w="${w.id}">${w.i} ${esc(w.n)}</button>`).join('')}</div>` : ''; } else if (t.dataset.b) { const x = B.l[t.dataset.i]; x[t.dataset.b] = t.dataset.b === 'p' ? cent(t.value) : t.value; } else if (t.id === 'bk') B.k = t.value; });
TUN.vor = d => { hinzu({w: d.w}, true); malen(); $('#neu').focus(); };
document.addEventListener('change', async e => { const t = e.target; if ((t.id === 'bonf' || t.id === 'bong') && t.files[0]) bonDatei(t.files[0]); else if (t.id === 'zurueck' && t.files[0]) { const d = pruefen(json(await t.files[0].text())); t.value = ''; if (!d) return melden('Das ist keine JustCart-Sicherung'); fragen('Sicherung einlesen?', 'Deine jetzige Liste und Einstellungen werden ersetzt.', 'Ersetzen', () => { D = d; sichern(); design(); alarmStellen(); malen(); aktualisieren(); }); } });

/* ---------- Schnittstelle zur App ---------- */
window.justcartBack = () => { if (!D.start) return false; if ($('#ov').innerHTML) { zu(); return true; } if (S !== 'liste') { gehe('liste'); return true; } return false; };
window.justcartFrei = () => !$('#ov').innerHTML && !laeuft && !($('#neu') && $('#neu').value);
window.justcartUpdate = s => melden({aktuell: 'JustCart ist aktuell', apk: 'Dafür brauchst du die neue APK von GitHub', fehler: 'Keine Verbindung zum Update'}[s] || s);
/** Läuft einmal am Tag im Hintergrund: Preise holen und Angebote melden */
async function alarmLauf() {
  try {
    await aktualisieren(); const schon = new Set((json(lager.lies('gemeldet')) || []).filter(x => typeof x === 'string')), o = opt(); let n = 0;
    for (const a of D.alarm) { let b = null; for (const k of D.laeden) for (const q of preiseIn(a, k, o)) if (q.x.a && (!b || q.p < b.p)) b = {...q, k}; const norm = schaetzung(a); if (!b || (norm && b.p >= norm * .95 && !b.x.s)) continue; const s = [nameVon(a), b.k, b.x.n, b.p, tagIso(new Date(Date.now() - 6 * 864e5)).slice(0, 7)].join('|'); if (schon.has(s)) continue; if (N.melde(100 + n++, `${nameVon(a)} im Angebot: ${euro(b.p)}`, `${produkt(b.x)} bei ${LAEDEN[b.k].n}${b.x.t ? ' bis ' + datum(b.x.t) : ''}`) !== false) schon.add(s); }
    lager.schreib('gemeldet', JSON.stringify([...schon].slice(-300)));
  } catch (e) { console.warn('Alarm: ' + e); } N.fertig();
}
const ALARM = !!N && /[?&]alarm/.test(location.search);
preiseSetzen(Q);
if (ALARM) alarmLauf(); else {
  design(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', design); malen(); if (!D.start) zeigen(willkommen); else aktualisieren(); if (N) N.alarm(D.alarm.length > 0); if (WEB && navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden && D.start) aktualisieren(); });
}
