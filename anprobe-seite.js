// Digitale Anprobe als Seite der App: Modell wählen, Figur einstellen, Sitz ablesen, Schnitt anpassen.
// zeige({ wurzel, mass, merke, stoff, farben, figur, merkeFigur, par, zurueck, schnitt, icon, ruhig })
const AnprobeSeite = (function () {
  'use strict';
  const { klemm, mix, sanft } = Anprobe, L = Schnitt, namen = (o) => Object.entries(o).map(([k, f]) => [k, f.name]);
  const WAHL = {
    art: [['wolle', 'Wollstoff'], ['denim', 'Denim'], ['viskose', 'Viskose']], form: namen(L.FORMEN), leib: namen(L.LEIB), bund: namen(L.BUND), lang: namen(L.LAENGE),
    figur: [['-1', 'flach'], ['0', 'normal'], ['1', 'stark']], bauch: [['0', 'normal'], ['0.5', 'leicht'], ['1', 'stark']], modus: [['0', 'Stoff'], ['1', 'Passform']], bereich: [['modell', 'Modell'], ['koerper', 'Figur'], ['anpassen', 'Anpassen']],
  };
  const MODELL = ['form', 'leib', 'bund', 'lang'], FIGUR = ['figur', 'bauch'], GRIFF = { wolle: { glanz: 0.35, koeper: 5 }, denim: { glanz: 0.12, koeper: 3.2 }, viskose: { glanz: 1, koeper: 0 } };
  const FERTIG = 2.19, BEIN = { schenkel: ['Oberschenkel', 0.75, 1.4], knie: ['Knie', 0.75, 1.4], wade: ['Wade', 0.7, 1.45] };
  const cm = (x) => Math.abs(x).toFixed(1).replace('.', ',').replace(',0', ''), halb = (x) => Math.max(0.5, Math.round(Math.abs(x) * 2) / 2), wahl = (k, name) => `<div class="wahl" role="radiogroup" aria-label="${name}" data-w="${k}">${WAHL[k].map(([v, n]) => `<button role="radio" data-v="${v}">${n}</button>`).join('')}</div>`;
  const gruppe = (k, name) => `<div><h2>${name}</h2>${wahl(k, name)}</div>`, regler = (k, name, hin) => `<div class="regler" role="group" aria-label="${name}"><span>${name}<small>${hin}</small></span><button data-s="${k}" data-r="-1" aria-label="${name}: weniger">−</button><output data-o="${k}" aria-live="polite"></output><button data-s="${k}" data-r="1" aria-label="${name}: mehr">+</button></div>`;

  function zeige(o) {
    const { wurzel, par, icon } = o, $ = (s) => wurzel.querySelector(s), alle = (s) => [...wurzel.querySelectorAll(s)]; let mass = { ...o.mass, modell: 'stoff' }, weg = false;
    const schaetz = Anprobe.beinMass(mass.huefte), erlaubt = (k, v) => v >= schaetz[k] * BEIN[k][1] && v <= schaetz[k] * BEIN[k][2], an = { art: 'wolle', figur: '0', bauch: '0', modus: '0', bereich: 'modell', ...o.figur, vergleich: par.has('vergleich') };
    for (const k of ['art', 'figur', 'bauch', 'modus', 'bereich']) { if (par.has(k)) an[k] = par.get(k); if (!WAHL[k].some(([v]) => v === an[k])) an[k] = WAHL[k][k === 'figur' ? 1 : 0][0]; } for (const k in BEIN) { const v = +(par.get(k) || an[k] || 0); an[k] = erlaubt(k, v) ? v : 0; }
    // Gemessene Umfänge von Knie und Wade gelten auch für den Schnitt: Er gibt dort von selbst Weite zu
    const beinSchnitt = () => { const neu = { knieUmfang: an.knie, wadeUmfang: an.wade }; if (neu.knieUmfang !== mass.knieUmfang || neu.wadeUmfang !== mass.wadeUmfang) { mass = { ...mass, ...neu }; o.merke(neu); } }; beinSchnitt();
    const merkeFigur = () => o.merkeFigur({ art: an.art, figur: an.figur, bauch: an.bauch, schenkel: an.schenkel, knie: an.knie, wade: an.wade });

    wurzel.innerHTML = `<section class="anprobe"><div class="buehne"><canvas id="puppe" role="img" aria-label="Hose auf der Puppe, zum Drehen ziehen"></canvas><header><button class="rund" id="zu" aria-label="Zurück">${icon('zurueck')}</button>${wahl('modus', 'Ansicht')}</header><span class="schild links" hidden>Ohne Anpassung</span><span class="schild rechts" hidden></span><div class="legende" hidden><span><i style="background:#CC2E1A"></i>spannt</span><span><i style="background:#F5C445"></i>stramm</span><span><i style="background:#CCD6C2"></i>gut</span><span><i style="background:#6B99C7"></i>steht ab</span></div></div>
      <div class="steuer"><h1>Anprobe</h1><div class="befund" aria-live="polite"><p>Die Hose wird angezogen …</p></div><button class="haupt" id="rat" hidden></button>${wahl('bereich', 'Bereich')}
        <div data-b="modell"><div><h2>Farbe</h2>${o.farben}</div>${gruppe('art', 'Stoffart')}${gruppe('form', 'Beinform')}${gruppe('leib', 'Leibhöhe')}${gruppe('bund', 'Bund')}<p class="hin" id="bundhin"></p>${gruppe('lang', 'Länge')}</div>
        <div data-b="koerper"><p>So sieht die Puppe aus. Taille, Hüfte und Länge kommen aus deinen Maßen: ${cm(mass.taille)}, ${cm(mass.huefte)} und ${cm(mass.laenge)} cm.</p>${gruppe('figur', 'Gesäß')}${gruppe('bauch', 'Bauch')}<div><h2>Beine</h2><div class="beine">${Object.entries(BEIN).map(([k, [n]]) => `<label>${n}<input data-m="${k}" inputmode="decimal" autocomplete="off" placeholder="etwa ${Math.round(schaetz[k])}" value="${an[k] ? String(an[k]).replace('.', ',') : ''}"></label>`).join('')}</div><p class="hin" id="beinhin" aria-live="polite"></p></div><button class="text" id="masse">Körpermaße ändern</button></div>
        <div data-b="anpassen"><p>Was du hier änderst, steht sofort auch in deinem Schnitt und im PDF.</p>${regler('gesaess', 'Gesäß', 'Hinterhose auf- oder zudrehen')}${regler('bauch', 'Bauch', 'Vordere Mitte höher und gerade')}<div class="zeile"><button class="neben" id="vergleich" aria-pressed="false">Vorher und nachher</button><button class="neben" id="neu">Neu anziehen</button></div></div>
        <button class="neben" id="schnitt">Schnitt und PDF ansehen</button><p class="hin">Die Anprobe ist gerechnet und zeigt, wo es ungefähr zieht. Ein Nesselmodell ersetzt sie nicht.</p></div></section>`;

    const leinwand = $('#puppe'), klein = Math.min(innerWidth, innerHeight) < 500, WEITE = +(par.get('h') || (klein ? 1.7 : 1.35)), sage = (t) => { $('.befund').innerHTML = t.map((s) => `<p>${s}</p>`).join(''); }, zu = { ende() {}, neu: false }; let teuer = 0;
    $('#zu').onclick = o.zurueck; $('#schnitt').onclick = $('#masse').onclick = o.schnitt;
    let B = null; try { B = AnprobeBild.neu(leinwand); } catch { /* Grafik nicht verfügbar */ } if (!B) { sage(['Dieses Gerät kann die 3D-Ansicht leider nicht zeigen. Alle Schnitte kannst du trotzdem berechnen und drucken.']); alle('[data-b], [data-w]').forEach((e) => { e.hidden = true; }); return zu; }
    let K, puppe, paar = [], start = 0, ruhig = false, dreh = +(par.get('dreh') ?? -0.55), malen = true, vorschlag = null;
    const farbe = () => ({ ...STOFFE[o.stoff()], ...GRIFF[an.art] }), rechne = (d = {}) => L.rechne({ ...mass, ...d }), OHNE = { gesaess: 0, bauch: 0, spitzeV: 0, spitzeH: 0 }, passt = () => mass.gesaess || mass.bauch || mass.spitzeV || mass.spitzeH;
    const koerper = () => { K = Anprobe.koerper(mass, { gesaess: +an.figur, bauch: +an.bauch, schenkel: an.schenkel, knie: an.knie, wade: an.wade }); if (puppe) puppe.weg(); puppe = B.puppe(K); };
    const naehe = (d) => { const R = rechne(d), Z = Anprobe.anzug(K, Anprobe.netz(R, WEITE), an.art), h = B.hose(Z, farbe()); h.lade(1); return { Z, h, R }; };
    function aufbau(neu) { // immer frisch angezogen: Reibung würde sonst die alte Lage festhalten und den Befund verfälschen. neu: mit Anlegen-Animation
      const alt = paar; paar = (an.vergleich ? [OHNE, {}] : [{}]).map(naehe); alt.forEach((p) => p.h.weg()); start = neu ? performance.now() : 0; ruhig = false; malen = true; vorschlag = null; sage([neu ? 'Die Hose wird angezogen …' : 'Der Stoff legt sich …']); male();
    }
    const wert = (k) => (MODELL.includes(k) ? (k === 'bund' && !L.LEIB[mass.leib].tiefer ? 'gerade' : mass[k]) : an[k]);
    function male() {
      $('.buehne').classList.toggle('zwei', !!an.vergleich); for (const w of alle('[data-w]')) for (const b of w.children) { b.setAttribute('aria-checked', b.dataset.v === wert(w.dataset.w)); }
      alle('[data-b]').forEach((e) => { e.hidden = e.dataset.b !== an.bereich; });
      $('#bundhin').textContent = !L.LEIB[mass.leib].tiefer ? 'Auf Taillenhöhe liegt ein gerader Bund richtig an. Wählst du den Formbund, rückt die Leibhöhe auf „Mittel“.' : mass.bund === 'form' ? 'Der Formbund ist gebogen zugeschnitten und folgt der Hüfte.' : 'So tief steht ein gerader Bund oben leicht ab. Ein Formbund liegt besser an.';
      for (const e of alle('[data-s]')) { const k = e.dataset.s, [a, b] = L.PASSFORM[k]; e.disabled = e.dataset.r < 0 ? mass[k] <= a : mass[k] >= b; } for (const e of alle('[data-o]')) { const v = mass[e.dataset.o]; e.textContent = v ? `${v > 0 ? 'stark' : 'flach'}, ${cm(v)} cm` : 'normal'; }
      $('.legende').hidden = an.modus !== '1'; $('#vergleich').setAttribute('aria-pressed', an.vergleich); alle('.schild').forEach((s) => { s.hidden = !an.vergleich; }); const vz = (x) => `${x > 0 ? '+' : '−'}${cm(x)} cm`; $('.schild.rechts').textContent = passt() ? [mass.gesaess && `Gesäß ${vz(mass.gesaess)}`, mass.bauch && `Bauch ${vz(mass.bauch)}`].filter(Boolean).join(', ') || 'Angepasst' : 'Noch keine Anpassung';
      const r = $('#rat'); r.hidden = !vorschlag; if (vorschlag) r.textContent = `Übernehmen: ${Object.entries(vorschlag).map(([k, v]) => `${k === 'gesaess' ? 'Gesäß' : k === 'bauch' ? 'Bauch' : 'Formbund'}${k === 'bund' ? '' : ' ' + vz(v)}`).join(', ')}`;
    }

    // ---------- Was man an der Hose sieht, in Worten ----------
    // Vergleich: dieselbe Hose ohne Anpassung auf einer normalen Figur mit denselben Maßen. Sie wird mitgerechnet, aber nicht gezeigt.
    // Das übernimmt ein zweiter Rechenkern. Geht das auf einem Gerät nicht, rechnet die Seite selbst.
    const bezuege = new Map(), sofort = par.has('fertig'); let kern = null, kernGeht = !sofort;
    const ohneKern = () => { kernGeht = false; kern?.terminate(); kern = null; };
    const imKern = (k, b, auftrag) => { try {
      if (!kern) { const u = URL.createObjectURL(new Blob([`const Schnitt=(${bauSchnitt})(),Anprobe=(${bauAnprobe})(Schnitt);onmessage=(e)=>{const{k,a}=e.data,Z=Anprobe.vergleich(...a);while(Z.zeit<=2.19)Z.lauf(4);postMessage({k,w:Z.messen()});};`], { type: 'text/javascript' })); kern = new Worker(u); URL.revokeObjectURL(u); kern.onmessage = (e) => { const q = bezuege.get(e.data.k); if (q && !q.w) { q.w = e.data.w; q.Z = null; } }; kern.onerror = ohneKern; }
      kern.postMessage({ k, a: auftrag }); b.seit = performance.now(); } catch { ohneKern(); } };
    const wieBezug = () => +an.figur === 0 && +an.bauch === 0 && !an.schenkel && !an.knie && !an.wade && !passt(); // normale Figur ohne Anpassung: Die gezeigte Hose ist selbst der Vergleich
    const bezug = () => { const k = JSON.stringify([MODELL.map(wert), an.art, an.knie, an.wade]); let b = bezuege.get(k); if (!b) { b = { w: null, Z: null }; bezuege.set(k, b); }
      if (!b.w && !b.Z && !b.seit && !wieBezug()) { const a = [{ ...mass, ...OHNE }, WEITE, an.art]; if (kernGeht) imKern(k, b, a); if (!kernGeht) b.Z = Anprobe.vergleich(...a); } return b; };
    const bezugWeiter = (n) => { const b = bezug(); if (b.w) return true; if (wieBezug()) { const { Z } = paar[paar.length - 1]; if (Z.zeit > FERTIG) b.w = Z.messen(); return !!b.w; }
      if (b.Z) { b.Z.lauf(n); if (b.Z.zeit > FERTIG) { b.w = b.Z.messen(); b.Z = null; } } else if (!kernGeht || performance.now() - b.seit > 25000) { if (kernGeht) ohneKern(); b.seit = 0; } return !!b.w; };
    function befund() {
      const { Z } = paar[paar.length - 1], w = Z.messen(), n = bezug().w, h = w.hinten - w.seite - n.hinten + n.seite, v = w.vorn - w.seite - n.vorn + n.seite, leer = w.leer - n.leer, zug = w.zug - Math.max(0, n.zug - 7), bz = w.bauch - Math.max(0, n.bauch - 12), s = [], g = mass.gesaess, b = mass.bauch, rat = {}; zu.mess = { ...w, h, v, leerer: leer, zugMehr: zug, bezug: n };
      if (!Z.toleranz) { for (const p of paar) { p.Z.toleranz = Math.max(0, n.zug - 7); p.h.lade(1); } malen = true; } // Farben und Worte messen gleich: Was auch bei normaler Figur anliegt, gehört zum Modell
      const [gMin, gMax] = L.PASSFORM.gesaess, bMax = L.PASSFORM.bauch[1], um = (k, x) => { rat[k] = x; return cm(x); };
      const tiefer = L.LEIB[mass.leib].tiefer, je = [0.36, 0.28].map((x) => x + tiefer * 0.04); // so viel hebt sich der Bund je cm Länge, bei tiefer Leibhöhe mehr
      // Ist es am Gesäß lockerer als bei normaler Figur, fehlt keine Länge: Dann findet der tiefe Bund keinen Halt und rutscht.
      const rutscht = h > 0.2 && tiefer && w.zug < n.zug - 3, tief = !rutscht && (h > 0.2 || (h > 0.12 && zug > 10)), eng = Object.keys(BEIN).filter((k) => w[k] > 14 && w.weite[k] < K.ziel[k] + 4), weite = zug > 20 && h < 0.3 && !eng.includes('schenkel');
      if (eng.includes('schenkel')) { /* erst die Weite am Bein klären, sie zieht auch am Bund */ }
      else if (weite) s.push('Die Hose spannt quer über Hüfte und Gesäß. Hier fehlt Weite: Gib an den Seitennähten zu.');
      else if (rutscht) s.push('Der Bund rutscht hinten etwas ab, weil ihm das flache Gesäß wenig Halt gibt. Nimm Bund und Hose an der hinteren Mitte oben etwas enger.');
      else if (tief) s.push(`Der Bund wird hinten nach unten gezogen.${zug > 11 ? ' Am Gesäß spannt der Stoff.' : ''} Der Hinterhose fehlt Länge. ${g < gMax ? `Gib am Gesäß etwa ${um('gesaess', Math.min(gMax - g, halb(h / je[0])))} cm zu.` : 'Mehr ist hier nicht möglich, prüf Sitzhöhe und Hüfttiefe.'}`);
      else if (h < -0.27 && g > 0) s.push(`Der Bund steht hinten zu hoch, die Hinterhose ist zu lang. Nimm am Gesäß etwa ${cm(-um0(rat, 'gesaess', -Math.min(g - gMin, halb(h / je[1]))))} cm weg.`);
      // Flaches Gesäß: Länge nur wegnehmen, bis der Bund stimmt. Was dann noch leer steht, ist zu viel Weite.
      else if (leer > 0.27 && h < -0.06 && g > gMin) s.push(`Hinten steht der Stoff leer ab, das Gesäß füllt die Hose nicht aus. Nimm am Gesäß etwa ${cm(-um0(rat, 'gesaess', -Math.min(g - gMin, 1.5, halb(h / 0.22))))} cm Länge weg.`);
      else if (leer > 0.45) s.push(`${g < 0 ? 'Die Länge der Hinterhose stimmt, am Gesäß bleibt noch Luft.' : 'Am Gesäß steht der Stoff leer ab, die Länge der Hinterhose stimmt aber.'} Nimm an der hinteren Mitte etwas Weite weg.`);
      else if (zug > 14) s.push('Am Gesäß liegt der Stoff noch stramm. Gib etwas Weite an der hinteren Mitte.');
      if (v > 0.25) s.push(`Der Bund wird vorn nach unten gezogen. ${b < bMax ? `Gib am Bauch etwa ${um('bauch', Math.min(bMax - b, halb(v / 0.9)))} cm Höhe zu.` : 'Mehr ist hier nicht möglich, prüf die Sitzhöhe.'}`);
      else if (v < -0.33 && b) s.push(`Der Bund steht vorn zu hoch. Nimm am Bauch etwa ${cm(-um0(rat, 'bauch', -Math.min(b, halb(v / 0.9))))} cm Höhe weg.`);
      if (bz > (weite ? 22 : 16)) s.push(`Am Bauch ${bz > 22 ? 'spannt der Stoff' : 'liegt der Stoff stramm'}. ${paar[paar.length - 1].R.vorn.abnaeher.length ? 'Näh die vorderen Abnäher flacher oder gib' : 'Gib'} an den Seitennähten zu.`);
      if (w.bund > 0.25 && mass.bund === 'gerade' && tiefer) { // erst der Bund: Solange er absteht, stimmen die anderen Werte nur ungefähr
        s.unshift(`Der gerade Bund steht oben etwa ${w.bund.toFixed(1).replace('.', ',')} cm ab. Ein Formbund liegt hier an.${s.length ? ' Ändere das zuerst und sieh dir den Rest danach an.' : ''}`); for (const k in rat) delete rat[k]; rat.bund = 'form'; }
      for (const k of eng) s.push(`${k === 'knie' ? 'Am Knie' : k === 'wade' ? 'An der Wade' : 'Am Oberschenkel'} ist die Hose zu eng: Sie ist dort ${cm(w.weite[k])} cm weit, das Bein hat ${cm(K.ziel[k])} cm.`);
      if (eng.length) s.push(`Gib ${eng.includes('schenkel') ? 'zuerst ' : ''}an Seiten- und Innenbeinnaht zu${mass.form === 'weit' ? '' : ' oder wähl eine weitere Beinform'}.`);
      vorschlag = Object.keys(rat).length ? rat : null; sage(s.length ? s : [`Der Bund sitzt waagerecht. ${zug > 9 ? 'Am Gesäß liegt der Stoff leicht an, ohne zu spannen.' : 'Der Stoff fällt glatt.'}`]); male();
    }
    const um0 = (rat, k, x) => { rat[k] = x; return x; };

    // ---------- Bild ----------
    const kamera = (weit = 0) => ({ dreh, neig: 0.09, von: an.vergleich || an.modus === '1' ? -34 : -20, bis: mass.laenge + (an.vergleich ? 22 : 10) + 10 * weit, breit: (an.vergleich ? 58 : 66) + 62 * weit });
    const groesse = () => { const d = Math.min(2, devicePixelRatio || 1), b = Math.round(leinwand.clientWidth * d), h = Math.round(leinwand.clientHeight * d); if (b && h && (leinwand.width !== b || leinwand.height !== h)) { leinwand.width = b; leinwand.height = h; malen = true; } };
    const zeichne = (lage = 1) => { const n = 1 - sanft((lage - 0.35) / 0.65); B.bild(paar.map((p) => ({ puppe, hose: par.has('nackt') ? null : p.h, modus: lage < 1 ? 0 : +an.modus, yS: p.R.yS, yB: p.R.tiefer0, boden: K.yF, lose: n })), kamera(n)); };
    function bild(t) {
      if (weg || !leinwand.isConnected) return; requestAnimationFrame(bild); if (document.hidden) return; groesse();
      const lage = klemm(((start ? (t - start) / 1000 : 99) - 0.7) / 2.2); if (lage < 1) { const a = performance.now(); bezug(); do paar.forEach((p) => { if (p.Z.zeit <= FERTIG) p.Z.lauf(2); }); while (performance.now() - a < 7); paar.forEach((p) => p.h.lade(Math.min(0.9999, lage))); zeichne(lage); return; }
      if (!ruhig) { // Zeitlupe, wenn das Gerät nicht mitkommt
        const a = performance.now(); let n = 0, da = false, steht = false; do { paar.forEach((p) => { if (p.Z.zeit <= FERTIG) p.Z.lauf(4); }); da = bezugWeiter(4); steht = paar.every((p) => p.Z.zeit > FERTIG); n += 4; } while (n < 24 && !(steht && da) && performance.now() - a < (teuer > 5 ? 28 : 12)); const m = performance.now(); // Ist das Malen teuer, lieber seltener malen und schneller fertig werden
        if (!steht || da) { paar.forEach((p) => p.h.lade(1)); zeichne(); malen = false; teuer = mix(teuer, performance.now() - m, 0.3); } if (steht && da) { ruhig = true; befund(); } }
      if (malen) { zeichne(); malen = false; }
    }

    // ---------- Bedienung ----------
    const speichere = (neu) => { mass = { ...mass, ...neu }; o.merke(neu); };
    for (const w of alle('[data-w]')) for (const b of w.children) b.onclick = () => { const k = w.dataset.w, v = b.dataset.v; if (wert(k) === v) return; if (MODELL.includes(k)) { speichere(k === 'bund' && v === 'form' && !L.LEIB[mass.leib].tiefer ? { bund: v, leib: 'mittel', bundmass: 0 } : k === 'leib' ? { leib: v, bundmass: 0 } : { [k]: v }); hinweis(); } else { an[k] = v; if (FIGUR.includes(k)) koerper(); if (k === 'art' || FIGUR.includes(k)) merkeFigur(); } if (k === 'modus' || k === 'bereich') { malen = true; male(); } else aufbau(false); };
    const stelle = (k, d) => { const [a, b] = L.PASSFORM[k]; speichere({ [k]: klemm(mass[k] + d, a, b) }); }; for (const e of alle('[data-s]')) e.onclick = () => { stelle(e.dataset.s, 0.5 * e.dataset.r); aufbau(false); };
    $('#rat').onclick = () => { for (const [k, v] of Object.entries(vorschlag || {})) if (k === 'bund') speichere({ bund: v }); else stelle(k, v); aufbau(false); $('.befund').scrollIntoView({ block: 'nearest' }); };
    $('#vergleich').onclick = () => { an.vergleich = !an.vergleich; aufbau(false); }; $('#neu').onclick = () => aufbau(!o.ruhig);
    const hinweis = (x) => { const w = L.rechne(mass).werte.mehr; $('#beinhin').textContent = x || `Umfang in cm. Leere Felder schätzt die App aus der Hüfte.${w.knie >= 0.1 || w.saum >= 0.1 ? ` Der Schnitt ist für deine Beine schon weiter: am Knie ${cm(w.knie)} cm, am Saum ${cm(w.saum)} cm.` : ''}`; }; hinweis();
    for (const f of alle('[data-m]')) { const k = f.dataset.m; f.onkeydown = (e) => { if (e.key === 'Enter') f.blur(); }; f.onchange = () => { const roh = f.value.trim().replace(',', '.'), v = roh ? +roh : 0, gut = !roh || erlaubt(k, v); f.setAttribute('aria-invalid', !gut); if (!gut) return hinweis(`${BEIN[k][0]}: Bitte einen Umfang zwischen ${Math.ceil(schaetz[k] * BEIN[k][1])} und ${Math.floor(schaetz[k] * BEIN[k][2])} cm eintragen.`); if (v === an[k]) return hinweis(); an[k] = v; merkeFigur(); beinSchnitt(); hinweis(); koerper(); aufbau(false); }; }
    let zieh = null; leinwand.onpointerdown = (e) => { zieh = [e.clientX, dreh]; leinwand.setPointerCapture(e.pointerId); }; leinwand.onpointermove = (e) => { if (zieh) { dreh = zieh[1] + (e.clientX - zieh[0]) * 0.009; malen = true; } }; leinwand.onpointerup = leinwand.onpointercancel = () => { zieh = null; };

    koerper(); groesse(); zu.ende = () => { weg = true; ohneKern(); paar.forEach((p) => p.h.weg()); B.gl.getExtension('WEBGL_lose_context')?.loseContext(); };
    Object.defineProperty(zu, 'neu', { get: () => false, set: () => { paar.forEach((p) => p.h.farbe(farbe())); malen = true; } }); // andere Farbe gewählt
    if (par.has('fertig')) { aufbau(false); const la = par.has('an') ? Math.min(0.9999, +par.get('an')) : 1; paar.forEach((p) => { p.Z.lauf(Math.round((+par.get('fertig') || 1.2) * 960)); p.h.lade(la); }); bezugWeiter(2116); befund(); zeichne(la); return zu; }
    aufbau(!o.ruhig); requestAnimationFrame(bild); return zu;
  }
  return { zeige };
})();
