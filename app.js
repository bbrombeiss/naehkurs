(function () {
  'use strict';
  const app = document.getElementById('app'), param = new URLSearchParams(location.search), { sanft, farbe } = Werkbank;
  const $ = (s) => app.querySelector(s), alle = (s) => [...app.querySelectorAll(s)], bei = (s, fn, e = 'click') => $(s)?.addEventListener(e, fn);
  // Allgemeines liegt unter hose., der Fortschritt eines Kurses unter der eigenen Kennung
  const speicher = {
    lies(k, sonst) { try { return JSON.parse(localStorage.getItem(k.includes('.') ? k : 'hose.' + k)) ?? sonst; } catch { return sonst; } },
    setze(k, v) { try { localStorage.setItem(k.includes('.') ? k : 'hose.' + k, JSON.stringify(v)); } catch { /* privater Modus */ } },
  };
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mass = { ...Schnitt.STANDARD, ...speicher.lies('mass', {}) }, stoff = 'aubergine', modell = 'stoff', R = Schnitt.rechne(mass);
  const rechne = () => { R = Schnitt.rechne({ ...mass, modell }); };
  let KURS, LEKTIONEN, ALLE, fertig, notizen, kid;
  const eigen = (k, sonst) => speicher.lies(`${kid}.${k}`, sonst), merke = (k, v) => speicher.setze(`${kid}.${k}`, v), kennung = (l, s) => LEKTIONEN[l].id + '.' + LEKTIONEN[l].schritte[s].szene;
  function waehleKurs(id) { const e = KURSLISTE.find((k) => k.id === id) || KURSLISTE[0]; kid = e.id; KURS = KURSE[kid]; LEKTIONEN = KURS.lektionen; ALLE = LEKTIONEN.flatMap((l, i) => l.schritte.map((s, j) => [i, j])); fertig = new Set(eigen('fertig', [])); notizen = eigen('notizen', {}); Klang.ordner = e.stimme; speicher.setze('kurs', kid); modell = e.modell || 'stoff'; rechne(); const st = [eigen('stoff', ''), e.stoff, speicher.lies('stoff', '')].find((s) => STOFFE[s]); if (st) stoff = st; faerbe(); }
  waehleKurs(param.get('kurs') || speicher.lies('kurs', ''));

  function faerbe() { const w = document.documentElement.style, o = STOFFE[stoff].ober; w.setProperty('--stoff', o); w.setProperty('--knopf', stoff === 'kamel' ? farbe(o, -0.3) : o); w.setProperty('--hauch', farbe(o, 0.9)); w.setProperty('--faden', STOFFE[stoff].faden); }

  // ---------- Bühne: spielt eine Szene auf einer Leinwand ab ----------
  function buehne(leinwand, name, { laut, schleife = true } = {}) {
    const S = SZENEN[name], ctx = leinwand.getContext('2d'), o = { t: 0, laeuft: true, dreh: 0, name }; let zuletzt = 0, halt = 0, weg = false, W = 0, H = 0, dpr = 1;
    const miss = () => { const r = leinwand.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2.5); W = r.width; H = r.height; const w = Math.round(W * dpr), h = Math.round(H * dpr); if (leinwand.width !== w || leinwand.height !== h) { leinwand.width = w; leinwand.height = h; } };
    o.zeichne = () => {
      if (W < 2 || H < 2) return; const rd = 10, feld = { x: rd, y: rd, w: W - 2 * rd, h: H - 2 * rd }, ganz = { x: 0, y: 0, w: W, h: H }, b = Werkbank.bank(ctx, S.box || S.flach ? feld : ganz, dpr, STOFFE[stoff]); b.zeit = zuletzt / 1000 || 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, leinwand.width, leinwand.height); if (S.box) { b.sicht(...S.box); b.tisch(S.papier); }
      S.m(b, (a, z) => sanft((o.t - a) / (z - a)), o.t, { R, stoffe: STOFFE[stoff], feld: ganz, dpr, dreh: o.dreh });
    };
    const bild = (jetzt) => {
      if (weg || !leinwand.isConnected) return; requestAnimationFrame(bild); const dt = Math.min(0.1, (jetzt - zuletzt) / 1000); zuletzt = jetzt; if (document.hidden) return;
      if (o.laeuft) { if (o.t < S.d) { o.t = Math.min(S.d, o.t + dt); halt = 0; if (o.t >= S.d) o.einmal = true; } else if (schleife && (halt += dt) > 3) o.t = 0; } else if (o.stand === o.t && !o.neu) return;
      const r = leinwand.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; o.stand = o.t; o.neu = false; o.zeichne(); if (laut) laut(o.t / S.d, o);
    };
    miss(); const ro = new ResizeObserver(() => { miss(); o.neu = true; o.zeichne(); }); ro.observe(leinwand); o.d = S.d; o.ende = () => { weg = true; ro.disconnect(); };
    if (ruhig && S.d < 1e8) { o.t = S.d; o.laeuft = false; o.neu = true; }
    // Mit dem Finger drehen (nur 3D-Bilder reagieren darauf), Tippen hält an
    let f = null; leinwand.addEventListener('pointerdown', (e) => { f = { x: e.clientX, y: e.clientY, d: o.dreh, w: false }; }); const mv = (e) => { if (!f) return; if (Math.abs(e.clientX - f.x) > 6) f.w = true; if (f.w) { o.dreh = f.d + (e.clientX - f.x) * 0.011; o.neu = true; } }, up = (e) => { if (f && !f.w && e.type === 'pointerup' && Math.abs(e.clientY - f.y) < 8 && o.tipp) o.tipp(); f = null; };
    leinwand.addEventListener('pointermove', mv); leinwand.addEventListener('pointerup', up); leinwand.addEventListener('pointercancel', up); leinwand.addEventListener('pointerleave', up);
    requestAnimationFrame((z) => { zuletzt = z; bild(z); }); return o;
  }

  let spiel = null, sperre = null;
  async function wach() { try { sperre = await navigator.wakeLock?.request('screen'); } catch { sperre = null; } }
  function zeige(html, art = '') { spiel?.ende(); spiel = null; Klang.still(); document.body.className = art; app.innerHTML = html; scrollTo(0, 0); const h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  const ICON = { zu: 'M6 6l12 12M18 6L6 18', ton: 'M4 10v4h3.500L12 18V6L7.500 10zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11', stumm: 'M4 10v4h3.500L12 18V6L7.500 10zM16 9.500l5 5M21 9.500l-5 5', zurueck: 'M14.500 5.500L8 12l6.500 6.500', weiter: 'M9.500 5.500L16 12l-6.500 6.500', nochmal: 'M5 12a7 7 0 107-7H8.500M11 2L8 5l3 3', pfeil: 'M9 6l6 6-6 6', haken: 'M5.500 12.500l4.200 4.200L18.500 8', los: 'M8.500 6v12l9.500-6z' };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  const z1 = (x) => x.toFixed(1).replace('.', ','), fest = (x) => x.replace(/(\d) (?=(cm|mm|m)\b)/g, '$1\u00a0'); // Zahl und Einheit nie trennen
  const wahl = () => `<div class="stoffe" role="radiogroup" aria-label="Stoff">${Object.entries(STOFFE).map(([k, s]) => `<button role="radio" aria-checked="${k === stoff}" aria-label="${s.name}" data-k="${k}" style="--f:${s.ober}"></button>`).join('')}<span aria-live="polite">${STOFFE[stoff].name}</span></div>`;
  const waehle = () => alle('.stoffe button').forEach((b) => b.addEventListener('click', () => { stoff = b.dataset.k; merke('stoff', stoff); faerbe(); alle('.stoffe button').forEach((c) => c.setAttribute('aria-checked', c === b)); $('.stoffe span').textContent = STOFFE[stoff].name; if (spiel) spiel.neu = true; }));

  // ---------- Weihnachtsgruß ----------
  function gruss() {
    const z = (i, n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1, schnee = Array.from({ length: 30 }, (_, i) => `<i style="left:${(z(i, 1) * 100).toFixed(1)}%;--g:${(2 + z(i, 2) * 4).toFixed(1)}px;--d:${(11 + z(i, 4) * 13).toFixed(1)}s;--v:-${(z(i, 5) * 24).toFixed(1)}s"></i>`).join('');
    zeige(`<div class="schnee" aria-hidden="true">${schnee}</div><section class="held"><canvas class="bild" aria-hidden="true"></canvas><div class="wort"><h1>${GRUSS.titel}</h1>${GRUSS.text.map((t) => `<p>${t}</p>`).join('')}${GRUSS.unterschrift ? `<p><strong>${GRUSS.unterschrift}</strong></p>` : ''}${wahl()}<button class="haupt">Auspacken</button></div></section>`, 'nacht');
    spiel = buehne($('.bild'), 'geschenk'); waehle(); bei('.haupt', () => { speicher.setze('begruesst', true); start(); });
  }

  // ---------- Startseite ----------
  const naechster = () => { const l = eigen('zuletzt', null), i = l ? ALLE.findIndex(([a, b]) => kennung(a, b) === l) : -1; if (i >= 0 && !fertig.has(l)) return ALLE[i]; return ALLE.slice(i + 1).find(([a, b]) => !fertig.has(kennung(a, b))) || ALLE.find(([a, b]) => !fertig.has(kennung(a, b))) || null; };
  function start(offen = -1) {
    const std = new Date().getHours(), n = naechster(), neu = !fertig.size && !eigen('zuletzt', null), installiert = navigator.standalone || matchMedia('(display-mode: standalone)').matches, iphone = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    zeige(`<section class="held"><canvas class="bild" role="img" aria-label="Drehbare Hose in deinem Stoff"></canvas><div class="wort"><h1>${std < 11 ? 'Guten Morgen' : std < 18 ? 'Guten Tag' : 'Guten Abend'}, Mama</h1>
        <p>${neu ? KURS.einstieg : n ? (fertig.size ? `Du hast ${fertig.size} von ${ALLE.length} Schritten erledigt.` : 'Mach dort weiter, wo du aufgehört hast.') : 'Du hast alle Schritte erledigt. Beim nächsten Mal geht es noch schneller.'}</p>${KURSLISTE.length > 1 ? `<button class="hosenwahl" id="andere"><span>${KURS.titel}</span><em>Andere Hose</em></button>` : ''}${wahl()}
        <button class="haupt" id="los">${neu ? 'Kurs beginnen' : n ? `Weiter: ${LEKTIONEN[n[0]].schritte[n[1]].titel}` : 'Von vorn beginnen'}</button><button class="neben" id="mass">Schnitt nach deinen Maßen</button><button class="neben" id="pdf">Schnitt als PDF</button></div></section>
      <section class="blatt">${iphone && !installiert ? '<p class="hinweis"><strong>Als App sichern:</strong> Tippe in Safari auf das Teilen-Symbol und dann auf „Zum Home-Bildschirm“.</p>' : ''}
        ${KURSLISTE.length > 1 ? `<h2 id="kurse">Welche Hose?</h2><div class="kurse">${KURSLISTE.map((k) => `<button data-kurs="${k.id}" aria-pressed="${k.id === kid}"><strong>${KURSE[k.id].titel}</strong><small>${(() => { const f = speicher.lies(k.id + '.fertig', []).length, g = KURSE[k.id].lektionen.reduce((a, l) => a + l.schritte.length, 0); return f ? `${Math.min(f, g)} von ${g} Schritten erledigt` : `${KURSE[k.id].lektionen.length} Lektionen`; })()}</small></button>`).join('')}</div>` : ''}
        <h2>Lektionen</h2><div class="lektionen">${LEKTIONEN.map((l, i) => { const d = l.schritte.filter((s, j) => fertig.has(kennung(i, j))).length; return `<details ${i === offen ? 'open' : ''}><summary><b>${i + 1}</b><span><strong>${l.titel}</strong><small>${l.kurz}</small></span><em class="${d === l.schritte.length ? 'voll' : ''}">${d === l.schritte.length ? icon('haken') + '<span class="nur">erledigt</span>' : `${d}/${l.schritte.length}`}</em></summary>
          <ol>${l.schritte.map((s, j) => `<li><button data-l="${i}" data-s="${j}"><span>${s.titel}${s.ton ? ' <small>wie bei der Stoffhose</small>' : ''}${notizen[kennung(i, j)] ? ' <small>mit Notiz</small>' : ''}</span>${fertig.has(kennung(i, j)) ? icon('haken') + '<span class="nur">erledigt</span>' : icon('pfeil')}</button></li>`).join('')}</ol><button class="text ganz" data-ganz="${i}">Lektion am Stück ansehen</button><p class="andere"><strong>Andere Hose?</strong> ${fest(l.andere)}</p></details>`; }).join('')}</div>
        ${KURS.hilfe ? `<h2>Wenn etwas nicht stimmt</h2><ul class="hilfe">${KURS.hilfe.map(([t, a, c]) => `<li><button data-l="${a - 1}" data-s="${c - 1}"><span>${t}<small>${LEKTIONEN[a - 1].schritte[c - 1].titel}</small></span>${icon('pfeil')}</button></li>`).join('')}</ul>` : ''}
        ${KURS.material ? `<h2>Bereitlegen</h2><ul class="material">${[...(KURS.stoff ? [KURS.stoff(R)] : []), ...KURS.material].map((m, i) => `<li><label><input type="checkbox" data-m="${i}" ${eigen('material', []).includes(i) ? 'checked' : ''}><span>${fest(m)}</span></label></li>`).join('')}</ul>` : ''}
        <h2>Gut zu wissen</h2><ul class="punkte"><li>Tippe auf eine Animation, um sie anzuhalten. Mit dem Regler darunter springst du an jede Stelle.</li><li>Hosen in 3D kannst du mit dem Finger drehen.</li><li>Unter jedem Schritt kannst du dir eine Notiz machen. Sie bleibt nur auf diesem Gerät.</li><li>Alle Maße sind Richtwerte. Dein Auge und das Nesselmodell haben das letzte Wort.</li><li>Hörst du nichts? Stell die Lautstärke höher und prüf das Tonsymbol im Kurs.</li></ul>
        ${KURS.quellen ? `<h2>Woher die Angaben stammen</h2><p>An diesen Fachquellen wurden die Angaben geprüft. Alles andere ist übliche Werkstattpraxis, und da hat jede Schneiderei ihre eigene Hand.</p><ul class="quellen">${KURS.quellen.map(([t, x, u]) => `<li><strong>${t}</strong> ${x} <a href="${u}" target="_blank" rel="noopener noreferrer">Quelle öffnen<span class="nur">: ${t}</span></a></li>`).join('')}</ul>` : ''}
        <p class="ende"><button class="text" id="gruss">Weihnachtsgruß noch einmal lesen</button></p></section>`);
    spiel = buehne($('.bild'), 'start'); waehle();
    bei('#los', () => { const z = n || ALLE[0]; oeffne(...z); }); bei('#andere', () => $('#kurse').scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth' })); bei('#mass', () => masse()); bei('#pdf', () => masse(null, 'pdf')); bei('#gruss', gruss); alle('[data-l]').forEach((b) => b.addEventListener('click', () => oeffne(+b.dataset.l, +b.dataset.s)));
    alle('[data-ganz]').forEach((b) => b.addEventListener('click', () => oeffne(+b.dataset.ganz, 0, true))); alle('[data-kurs]').forEach((b) => b.addEventListener('click', () => { waehleKurs(b.dataset.kurs); start(); }));
    alle('[data-m]').forEach((c) => c.addEventListener('change', () => merke('material', alle('[data-m]:checked').map((d) => +d.dataset.m))));
    if (offen >= 0) $('details[open]')?.scrollIntoView({ block: 'center' });
  }

  // ---------- Schritt ----------
  let hier = null;
  function oeffne(l, s, ganz) { Klang.start(); wach(); schritt(l, s, ganz); }
  // ganz: die Lektion läuft am Stück durch, nichts wird als erledigt markiert
  function schritt(l, s, ganz = false) {
    const L = LEKTIONEN[l], x = L.schritte[s], i = ALLE.findIndex(([a, b]) => a === l && b === s); hier = [l, s]; if (!ganz) merke('zuletzt', kennung(l, s));
    zeige(`<section class="kurs"><header><button class="rund" id="zu" aria-label="Zur Übersicht">${icon('zu')}</button><div class="wo"><span>${l + 1}. ${L.titel}${ganz ? ', am Stück' : ''}</span><div class="schritte" role="img" aria-label="Schritt ${s + 1} von ${L.schritte.length}">${L.schritte.map((_, j) => `<i class="${j < s ? 'war' : j === s ? 'jetzt' : ''}"></i>`).join('')}</div></div><button class="rund" id="ton" aria-pressed="${Klang.an}" aria-label="Stimme">${icon(Klang.an ? 'ton' : 'stumm')}</button></header>
      <div class="film"><canvas class="bild" role="img" aria-label="Animation: ${x.titel}"></canvas><button class="spiel" hidden aria-label="Animation fortsetzen">${icon('los')}</button><input type="range" min="0" max="1000" value="0" aria-label="Stelle in der Animation"></div>
      <div class="lese"><h1>${x.titel}</h1><p class="haupttext">${x.text}</p>${x.masse?.length ? `<ul class="masse">${x.masse.map((m) => `<li>${fest(m)}</li>`).join('')}</ul>` : ''}${L.id === 'passform' ? '<button class="text" id="mass">In deinem Schnitt einstellen</button>' : l === 0 ? '<button class="text" id="mass">Mit deinen Maßen rechnen</button>' : ''}<aside><h2>Meisterkniff</h2><p>${x.kniff}</p></aside><label class="notiz"><span>Deine Notiz</span><textarea rows="2" placeholder="Zum Beispiel: bei Wolle 7 mm gedehnt"></textarea></label></div>
      <footer><button class="rund" id="zurueck" aria-label="Voriger Schritt" ${i ? '' : 'disabled'}>${icon('zurueck')}</button><button class="rund" id="nochmal" aria-label="Noch einmal zeigen und vorlesen">${icon('nochmal')}</button><button class="haupt" id="weiter">${ganz ? 'Selbst weiterblättern' : i === ALLE.length - 1 ? 'Fertig' : s === L.schritte.length - 1 ? 'Nächste Lektion' : 'Weiter'}</button></footer></section>`, 'imkurs');
    const r = $('input[type=range]'), p = $('.spiel'); let zieht = false;
    const o = spiel = buehne($('.bild'), x.szene, { laut: (n) => { if (!zieht) { r.value = n * 1000; r.style.setProperty('--n', n * 100 + '%'); } } });
    const pause = (an) => { o.laeuft = !an; p.hidden = !an; }; o.tipp = () => pause(o.laeuft); p.addEventListener('click', () => pause(false)); if (!o.laeuft) p.hidden = false;
    r.addEventListener('input', () => { zieht = true; pause(true); o.t = r.value / 1000 * o.d; r.style.setProperty('--n', r.value / 10 + '%'); }); r.addEventListener('change', () => { zieht = false; });
    const no = $('.notiz textarea'), kk = kennung(l, s); no.value = notizen[kk] || ''; no.addEventListener('input', () => { const v = no.value.trim(); if (v) notizen[kk] = v; else delete notizen[kk]; merke('notizen', notizen); });
    // Am Stück: weiter, sobald Stimme und Animation fertig sind. Hält sie an, wartet auch der Kurs.
    const folgt = () => { clearTimeout(o.folge); if (spiel !== o || !ganz) return; if ((o.einmal || ruhig) && (o.laeuft || ruhig) && document.activeElement !== no) { if (s < L.schritte.length - 1) schritt(l, s + 1, true); else { sperre?.release?.().catch(() => {}); start(l); } } else o.folge = setTimeout(folgt, 400); };
    const stillWeiter = () => { if (ganz && !Klang.an) o.folge = setTimeout(folgt, Math.max(4, (x.text.length + x.kniff.length) / 14) * 1000); };
    const lies = () => Klang.sprich(x.ton || l + 1, `${x.titel}. ${x.text}`, () => { if (spiel === o) o.kniff = setTimeout(() => { if (spiel === o) { $('aside').classList.add('an'); $('aside').scrollIntoView({ block: 'end', behavior: ruhig ? 'auto' : 'smooth' }); Klang.sprich(x.ton || l + 1, x.kniff, () => { $('aside')?.classList.remove('an'); if (ganz) o.folge = setTimeout(folgt, 1200); }); } }, 700); });
    const stop = () => { clearTimeout(o.kniff); clearTimeout(o.folge); $('aside')?.classList.remove('an'); Klang.still(); };
    const geh = (n) => { stop(); if (n >= ALLE.length) return geschafft(); if (n >= 0) schritt(...ALLE[n]); };
    bei('#zu', () => { stop(); sperre?.release?.().catch(() => {}); start(l); }); bei('#zurueck', () => geh(i - 1)); bei('#weiter', () => { if (ganz) { stop(); return schritt(l, s); } fertig.add(kennung(l, s)); merke('fertig', [...fertig]); geh(i + 1); });
    bei('#nochmal', () => { stop(); pause(false); o.t = 0; Klang.start(); lies(); }); bei('#mass', () => { stop(); masse([l, s], L.id === 'passform' ? 'passform' : ''); });
    bei('#ton', () => { stop(); const an = Klang.schalte(); $('#ton').setAttribute('aria-pressed', an); $('#ton').innerHTML = icon(an ? 'ton' : 'stumm'); if (an) { Klang.start(); lies(); } else stillWeiter(); });
    Klang.lade(x.ton || l + 1); if (ALLE[i + 1]) Klang.lade(LEKTIONEN[ALLE[i + 1][0]].schritte[ALLE[i + 1][1]].ton || ALLE[i + 1][0] + 1); lies(); stillWeiter();
  }
  function geschafft() {
    zeige(`<section class="held"><canvas class="bild" role="img" aria-label="Die fertige Hose"></canvas><div class="wort"><h1>Fertig!</h1><p>${KURS.schluss.replace(/^Fertig[.!] /, '')}</p><button class="haupt">Zur Übersicht</button></div></section>`); spiel = buehne($('.bild'), 'start'); Klang.sprich(LEKTIONEN.length, KURS.schluss); bei('.haupt', () => start());
  }

  // ---------- Schnitt nach Maß ----------
  const FELDER = [['taille', 'Taillenumfang', 'Um die schmalste Stelle'], ['huefte', 'Hüftumfang', 'An der stärksten Stelle'], ['hueftTiefe', 'Hüfttiefe', 'Seitlich, Taille bis Hüfte'], ['sitz', 'Sitzhöhe', 'Im Sitzen, Taille bis Stuhlfläche'], ['laenge', 'Seitenlänge', 'Taille bis Saum'], ['schritt', 'Schrittnaht', 'Nach Wunsch, zur Kontrolle']];
  // Passform: Name, Hinweis, Beschriftung des Werts, welches Teil sich ändert
  const FIGUR = [['gesaess', 'Gesäß', 'Hinterhose an der Hüftlinie auf- oder zudrehen', (v) => (v ? `${v > 0 ? 'stark' : 'flach'}, ${zk(v)} cm` : 'normal'), 'hinten'], ['bauch', 'Bauch', 'Vordere Mitte höher und gerade', (v) => (v ? `stark, ${zk(v)} cm` : 'normal'), 'vorn'], ['spitzeV', 'Schrittspitze vorn', 'Länger, wenn Falten nach vorn ziehen', (v) => (v ? `${v > 0 ? '+' : '−'}${zk(v)} cm` : 'normal'), 'vorn'], ['spitzeH', 'Schrittspitze hinten', 'Länger, wenn Falten nach hinten ziehen', (v) => (v ? `${v > 0 ? '+' : '−'}${zk(v)} cm` : 'normal'), 'hinten']], zk = (v) => String(Math.abs(v)).replace('.', ',');
  function masse(zurueck, ziel = '') {
    const beispiel = () => FELDER.every(([k]) => mass[k] === Schnitt.STANDARD[k]);
    let teil = 'vorn'; SZENEN.plan.nah = false;
    zeige(`<section class="mass"><header><button class="rund" id="zu" aria-label="Zurück">${icon('zurueck')}</button><h1>Schnitt nach Maß</h1></header><div class="links"><p><strong>${KURS.titel}.</strong> Trag Körpermaße in Zentimetern ein. Der Schnitt und alle Animationen rechnen sofort mit.</p>
      <div class="form">${FELDER.map(([k, n, h]) => `<label for="f-${k}"><span>${n}<small>${h}</small></span><input id="f-${k}" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" value="${mass[k] ? String(mass[k]).replace('.', ',') : ''}" aria-describedby="e-${k}"></label><p class="fehler" id="e-${k}" hidden></p>`).join('')}</div>
      <div class="wahl" role="radiogroup" aria-label="Hosenform">${Object.entries(Schnitt.FORMEN).map(([k, f]) => `<button role="radio" data-form="${k}" aria-checked="${k === mass.form}">${f.name}</button>`).join('')}</div><p class="kontrolle" aria-live="polite"></p><section class="pdf" aria-labelledby="pdf-titel"><h2 id="pdf-titel">In Originalgröße drucken</h2><p>Alle Schnittteile mit Nahtzugaben, auch Bund, Besätze und Taschenbeutel. Miss vor dem Zuschneiden das Prüfquadrat nach.</p><p class="hinweis" id="pdf-hinweis" aria-live="polite"></p><button class="haupt" id="drucken" aria-describedby="pdf-hinweis">PDF für A4-Drucker</button><p class="klein" id="a4-info"></p><button class="neben" id="gross" aria-describedby="pdf-hinweis">PDF für den Copyshop</button><p class="klein" id="a0-info"></p></section><button class="text" id="leer">Auf Beispielmaße zurücksetzen</button></div>
      <div class="rechts"><div class="wahl" role="radiogroup" aria-label="Schnittteil"><button role="radio" data-teil="vorn" aria-checked="true">Vorderhose</button><button role="radio" data-teil="hinten" aria-checked="false">Hinterhose</button><button role="radio" data-teil="klein" aria-checked="false">Kleinteile</button></div><div class="probe"><canvas class="bild plan" role="img" aria-label="Schnittzeichnung"></canvas><section class="figur" aria-labelledby="figur-titel"><h2 id="figur-titel">An die Figur anpassen</h2><p>Hier trägst du ein, was du am Nesselmodell geändert hast. Alle Teile und das PDF ändern sich mit, die rote Linie zeigt den Schnitt davor.</p>${FIGUR.map(([k, n, h]) => `<div class="regler" role="group" aria-labelledby="g-${k}"><span id="g-${k}">${n}<small>${h}</small></span><button data-p="${k}" data-r="-1" aria-label="${n}: weniger">−</button><output id="o-${k}" aria-live="polite"></output><button data-p="${k}" data-r="1" aria-label="${n}: mehr">+</button></div>`).join('')}</section></div><ol class="kleinteile" hidden></ol><div id="punkte"><h2>Punkte zum Übertragen</h2><p>Abstand vom Hosenbruch und Höhe unter der Taille, ohne Nahtzugabe.</p><table><thead><tr><th>Punkt</th><th>vom Bruch</th><th>Höhe</th></tr></thead><tbody></tbody></table></div><h2>Kontrollwerte</h2><dl></dl></div></section>`);
    const male = () => {
      FIGUR.forEach(([k, , , t]) => { const [a, b] = Schnitt.PASSFORM[k]; $('#o-' + k).textContent = t(mass[k]); $(`[data-p="${k}"][data-r="-1"]`).disabled = mass[k] <= a; $(`[data-p="${k}"][data-r="1"]`).disabled = mass[k] >= b; });
      const kl = teil === 'klein'; $('#punkte').hidden = kl; $('.kleinteile').hidden = !kl; if (kl) $('.kleinteile').innerHTML = Teile.klein(R).map((t) => `<li><strong>${t.name}</strong> ${t.wie.replace(/ × /g, '\u00a0×\u00a0')}</li>`).join('');
      alle('[data-teil]').forEach((e) => e.setAttribute('aria-checked', e.dataset.teil === teil));
      const a4 = Druck.seiten(R).anzahl, a0 = Druck.bogen(R); $('#a4-info').textContent = `${a4} Blätter. Welche Teile auf welchem Blatt liegen, steht vorn.`; $('#a0-info').textContent = `Alles am Stück, nichts zu kleben: ${a0.anzahl === 1 ? 'ein Bogen' : a0.anzahl + ' Bögen'}, 84 cm breit. Dort „Originalgröße, 100\u00a0%“ verlangen.`;
      const T = R[kl ? 'vorn' : teil], q = T.p, h = teil === 'hinten', jeans = modell === 'jeans', c = (x) => `${z1(Math.abs(x))} <small>${Math.abs(x) < 0.05 ? '' : x < 0 ? 'zur Mitte' : 'zur Seite'}</small>`;
      const pu = [[h && jeans ? 'Mitte, Sattelnaht' : 'Mitte, Taille', q.mitteO], h ? ['Mitte, Beginn Bogen', q.mitteK] : ['Mitte, Hüftlinie', q.mitteH], ['Ecke für den Schrittbogen', q.ecke], ['Schrittspitze', q.spitze], [h && jeans ? 'Seite, Sattelnaht' : 'Seite, Taille', q.seiteO], ['Seite, Hüftlinie', q.seiteH], ['Knie innen', q.kniI], ['Knie außen', q.kniA], ['Saum innen', q.sauI], ['Saum außen', q.sauA]];
      $('tbody').innerHTML = pu.map(([n, p]) => `<tr><th scope="row">${n}</th><td>${c(p[0])}</td><td>${p[1] < -0.05 ? '+' + z1(-p[1]) + ' <small>über Taille</small>' : z1(Math.abs(p[1]))}</td></tr>`).join('');
      const w = R.werte, ab = T.abnaeher, falten = R.vorn.falten; $('dl').innerHTML = [['Abstand Schrittbogen zur Ecke', h ? '4,5 cm' : '3 cm'], [falten && !h ? 'Bundfalten' : 'Abnäher', falten && !h ? falten.map((f) => `${f.b - f.a} cm Inhalt`).join('<br>') : ab.length ? ab.map((a) => `${z1(a.w)} breit, ${a.l} lang`).join('<br>') : h && jeans ? 'im Sattel' : 'keiner'], ['Hüftweite der Hose', z1(w.hueftweite) + ' cm'], ...(modell === 'gummi' ? [['Obere Weite der Hose', z1(w.oben) + ' cm'], ['Gummi, erster Zuschnitt', w.gummi + ' cm']] : [['Bundweite, fertig', z1(w.bundweite) + ' cm' + (jeans ? '<br><small>3 cm unter der Taille</small>' : '')], ['Obere Weite der Hose', z1(w.bundweite + 1) + ' cm<br><small>1 cm wird eingehalten</small>']]), ['Schrittnaht im Schnitt', z1(w.schrittnaht) + ' cm'], ['Saumweite', R.f.saum + ' cm']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      const d = mass.schritt ? w.schrittnaht + w.zurTaille - mass.schritt : null; $('.kontrolle').textContent = d === null ? '' : d < -0.5 ? `Der Schnitt ist im Schritt ${z1(-d)} cm kürzer als dein Körpermaß. Prüf zuerst die Sitzhöhe, dann verlängere unten die hintere Schrittspitze.` : d > 4 ? `Der Schnitt ist im Schritt ${z1(d)} cm länger als dein Körpermaß. Prüf am Nesselmodell, ob er zu tief sitzt.` : `Die Schrittnaht passt: ${z1(Math.abs(d))} cm ${d < 0 ? 'kürzer' : 'länger'} als dein Körpermaß.`;
      $('#pdf-hinweis').classList.toggle('hinweis', beispiel());
      $('#pdf-hinweis').textContent = beispiel() ? 'Oben stehen noch die Beispielmaße. Trag zuerst deine eigenen ein.' : `Mit deinen Maßen: Taille ${z1(mass.taille)}, Hüfte ${z1(mass.huefte)}, Form ${R.f.name}`;
      SZENEN.plan.teil = teil; if (spiel) spiel.neu = true;
    };
    alle('.form input').forEach((e) => e.addEventListener('input', () => {
      const k = e.dataset.k, [a, b] = Schnitt.GRENZEN[k], v = parseFloat(e.value.replace(',', '.')), leer = !e.value.trim(), m = $('#e-' + k), ok = leer ? k === 'schritt' : v >= (k === 'schritt' ? 45 : a) && v <= b; e.setAttribute('aria-invalid', !ok); m.hidden = ok; if (!ok) { m.textContent = `Bitte einen Wert zwischen ${k === 'schritt' ? 45 : a} und ${b} cm eintragen.`; return; }
      const neu = { ...mass, [k]: leer ? 0 : v }; if (neu.sitz <= neu.hueftTiefe + 2) { m.hidden = false; m.textContent = 'Die Sitzhöhe muss mindestens 3 cm größer sein als die Hüfttiefe.'; return; } if (neu.huefte < neu.taille) { m.hidden = false; m.textContent = 'Der Hüftumfang muss mindestens so groß sein wie der Taillenumfang.'; return; } alle('.fehler').forEach((f) => { f.hidden = true; }); mass = neu; speicher.setze('mass', mass); rechne(); male();
    }));
    alle('[data-form]').forEach((b) => b.addEventListener('click', () => { mass.form = b.dataset.form; speicher.setze('mass', mass); rechne(); alle('[data-form]').forEach((c) => c.setAttribute('aria-checked', c === b)); male(); }));
    alle('[data-teil]').forEach((b) => b.addEventListener('click', () => { teil = b.dataset.teil; SZENEN.plan.nah = false; male(); }));
    alle('[data-p]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.p, [u, o] = Schnitt.PASSFORM[k]; mass[k] = Math.min(o, Math.max(u, mass[k] + 0.5 * b.dataset.r)); teil = FIGUR.find((f) => f[0] === k)[4]; SZENEN.plan.nah = true; speicher.setze('mass', mass); rechne(); male(); }));
    bei('#leer', () => { mass = { ...Schnitt.STANDARD }; speicher.setze('mass', {}); rechne(); masse(zurueck); }); const pdf = (gross) => { const falsch = alle('.form input').find((e) => !$('#e-' + e.dataset.k).hidden); if (falsch) falsch.focus(); else Druck.drucke(R, gross); }; bei('#drucken', () => pdf(false)); bei('#gross', () => pdf(true)); bei('#zu', () => (zurueck ? oeffne(...zurueck) : start()));
    spiel = buehne($('.plan'), 'plan'); male(); if (ziel === 'passform') $('.probe').scrollIntoView({ block: 'start' }); else if (ziel === 'pdf' && !beispiel()) $('.pdf').scrollIntoView({ block: 'center' });
  }

  // Der Schnitt ohne die Passform-Änderungen, zum Vergleich
  let vorherVon = '', vorherR = null;
  function vorher(R) { const k = JSON.stringify(R.m); if (k !== vorherVon) { vorherVon = k; const n = Object.keys(Schnitt.PASSFORM); vorherR = n.some((p) => R.m[p]) ? Schnitt.rechne({ ...R.m, ...Object.fromEntries(n.map((p) => [p, 0])) }) : null; } return vorherR; }
  // Übersicht der Kleinteile, so dicht gepackt, wie es das Feld erlaubt
  let klein = null;
  function kleinteile(b, R, feld) {
    const k = JSON.stringify(R.m) + Math.round(feld.w / feld.h * 20);
    if (!klein || klein.k !== k) { const t = Teile.klein(R), g = t.map((q) => Teile.kasten(q.umriss)); for (let W = 50; W < 400; W += 4) { const H = W * feld.h / feld.w; let p; try { p = Teile.packe(g.map((q) => ({ w: q.w + 2, h: q.h + 2 })), W, [H]); } catch { continue; } if (p.length === 1) { klein = { k, t, g, W, H, platz: p[0].platz }; break; } } }
    b.sicht(-1, -1, klein.W + 2, klein.H + 2); b.tisch(true);
    for (const p of klein.platz) { const t = klein.t[p.i], g = klein.g[p.i], f = ([x, y]) => (p.quer ? [p.x + 1 + g.h - (y - g.y), p.y + 1 + x - g.x] : [p.x + 1 + x - g.x, p.y + 1 + y - g.y]), u = t.umriss.map(f); b.stoff(u, 'papier', { h: 0.5 }); if (t.naht) { const n = t.naht.map(f); b.bleistift([...n, n[0]], 1, { w: 1.1, strich: [5, 4] }); } b.bleistift([...u, u[0]], 1, { w: 2 }); const m = f([g.x + g.w / 2, g.y + g.h / 2]); b.wort(String(p.i + 1), ...m, { gross: 14 }); }
  }

  // Zwei Bilder, die nur die App braucht
  SZENEN.geschenk = { box: null, d: 1e9, m: (b, P, t, k) => SZENEN._.hose(b, k, { dreh: 0.5 + t * 0.35, von: -10, marken: [{ y: 6, band: 1, n: sanft(t / 1.8) }, { u: 0.25, von: -4, bis: k.R.yL, band: 1, n: sanft((t - 1.2) / 2.4) }, { u: 0.75, von: -4, bis: k.R.yL, band: 1, n: sanft((t - 1.2) / 2.4) }] }) };
  SZENEN.plan = { box: null, flach: true, d: 0.01, papier: true, teil: 'vorn', m: (b, P, t, { R, feld }) => {
    if (SZENEN.plan.teil === 'klein') return kleinteile(b, R, feld);
    const T = R[SZENEN.plan.teil], q = T.p, x0 = q.spitze[0] - 12, x1 = Math.max(q.seiteH[0], q.kniA[0]) + 13; const nah = SZENEN.plan.nah; if (nah) b.sicht(x0 + 3, -9, x1 - x0 - 6, R.yS + 21); else b.sicht(x0, -7, x1 - x0, R.yL + 11); b.tisch(true); for (const y of [0, R.yH, R.yS, R.yK]) b.bleistift([[x0 + 9, y], [x1 - 10, y]], 1, { a: 0.35, w: 1 });
    const vor = vorher(R); b.stoff(T.umriss, 'papier', { h: 0.5 }); if (vor) { const u = vor[SZENEN.plan.teil].umriss; b.linie([...u, u[0]], { f: '#C2410C', w: 1.6, strich: [6, 5] }); } b.bleistift([...T.umriss, T.umriss[0]], 1, { w: 2.6 }); if (T.falten) T.falten.forEach((f) => { for (const x of [f.a, f.b]) b.bleistift([[x, 0], [x, 9]], 1, { w: 2 }); b.pfeil([f.b, 3], [f.a + 0.4, 3], { f: '#33413F', w: 1.8 }); }); if (R.modell === 'jeans') { if (SZENEN.plan.teil === 'vorn') b.bleistift(Teile.eingriff(R).kurve, 1, { w: 2 }); else { const g = Teile.gesaessPlatz(R).form; b.bleistift([...g, g[0]], 1, { w: 1.6, strich: [5, 4] }); } } b.bleistift([[0, -4], [0, R.yL + 2]], 1, { w: 1.4, strich: [8, 5] }); T.abnaeher.forEach((a) => b.bleistift([[a.m[0] - a.q[0] * a.w / 2, a.m[1] - a.q[1] * a.w / 2], [a.m[0] + a.r[0] * a.l, a.m[1] + a.r[1] * a.l], [a.m[0] + a.q[0] * a.w / 2, a.m[1] + a.q[1] * a.w / 2]], 1, { w: 2 }));
    const c = SZENEN._.cm; b.mass([q[SZENEN.plan.teil === 'vorn' ? 'mitteH' : 'mitteK'][0], R.yH], [q.seiteH[0], R.yH], c(q.seiteH[0] - (SZENEN.plan.teil === 'vorn' ? q.mitteH[0] : R.xb))); if (nah) return; b.mass([q.kniI[0], R.yK], [q.kniA[0], R.yK], c(q.kniA[0] - q.kniI[0])); b.mass([q.sauI[0], R.yL - 5], [q.sauA[0], R.yL - 5], c(q.sauA[0] - q.sauI[0])); b.mass([x1 - 5, 0], [x1 - 5, R.yS], c(R.yS)); b.mass([x1 - 5, R.yS], [x1 - 5, R.yL], c(R.yL - R.yS));
  } };

  document.addEventListener('visibilitychange', () => { if (document.hidden) Klang.still(); else if (hier && document.body.classList.contains('imkurs')) wach(); });
  addEventListener('keydown', (e) => { if (!document.body.classList.contains('imkurs') || e.target.matches('input, textarea')) return; if (e.key === 'ArrowRight') $('#weiter').click(); if (e.key === 'ArrowLeft') $('#zurueck').click(); });
  faerbe(); if (param.get('lektion')) schritt(+param.get('lektion') - 1, (+param.get('schritt') || 1) - 1); else if (param.has('mass')) masse(); else if (speicher.lies('begruesst', false) || param.has('start')) start(); else gruss();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
