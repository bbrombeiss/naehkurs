// Schnitt in Originalgröße als PDF auf A4-Seiten. Punkte in Zentimetern, Schrift und Blatt in Millimetern.
const Druck = (function () {
  'use strict';
  const RAND = 12, B = 210 - 2 * RAND, H = 297 - 2 * RAND, UEBER = 10; // Blattrand, nutzbare Fläche, Klebestreifen
  const f = (x) => (Math.round(x * 1000) / 1000).toString(), K = 72 / 25.4;
  // Strichart: Stärke in mm, Strichelung, Grauwert
  const ART = { s: [0.7], n: [0.4, '5 2.5'], d: [0.25, '1.5 1.5'], f: [0.35], v: [0.4], p: [0.6], r: [0.15], k: [0.3, '', 0.6] };
  const pfad = (p, k = 'n', zu = false) => { const [w, s = '', g = 0] = ART[k]; return `${w} w [${s}] 0 d ${g} G ${p.map((q, i) => `${f(q[0] * 10)} ${f(q[1] * 10)} ${i ? 'l' : 'm'}`).join(' ')} ${k === 'v' ? 'b' : zu ? 's' : 'S'}\n`; };
  const linie = (a, b, k) => pfad([a, b], k);
  // Text: Helvetica ist in jedem PDF-Programm eingebaut, die Breite misst der Browser
  const stift = document.createElement('canvas').getContext('2d'), breite = (t, g, fett) => { stift.font = `${fett ? 'bold ' : ''}100px Helvetica, Arial, sans-serif`; return stift.measureText(t).width * g / 100; };
  const SONDER = { '„': '\\204', '“': '\\223', '•': '\\225' }, roh = (t) => t.replace(/[\\()]/g, '\\$&').replace(/[„“•]/g, (c) => SONDER[c]);
  const wort = (x, y, t, g = 5, an = 'start', w = 0, fett = false, grau = 0) => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180), v = an === 'start' ? 0 : breite(t, g, fett) * (an === 'end' ? 1 : 0.5); return `BT ${grau} g /${fett ? 'F2' : 'F1'} ${g} Tf ${f(c)} ${f(s)} ${f(s)} ${f(-c)} ${f(x * 10 - c * v)} ${f(y * 10 - s * v)} Tm (${roh(t)}) Tj ET 0 g\n`; };
  const quer = (umriss, y) => { const x = []; umriss.forEach((q, i) => { const r = umriss[(i + 1) % umriss.length]; if ((q[1] - y) * (r[1] - y) <= 0 && q[1] !== r[1]) x.push(q[0] + (r[0] - q[0]) * (y - q[1]) / (r[1] - q[1])); }); return [Math.min(...x), Math.max(...x)]; };

  // Vorder- oder Hinterhose mit allen Einzeichnungen
  function teil(R, hinten) {
    const T = hinten ? R.hinten : R.vorn, p = T.p, z = hinten ? SZENEN._.zugH(R) : SZENEN._.zugV(R), name = hinten ? 'Hinterhose' : 'Vorderhose', jeans = R.modell === 'jeans';
    let s = pfad(z, 's', true) + pfad(T.umriss, 'n', true);
    const o = Math.max(0, p.mitteO[1]);
    s += linie([0, o + 1], [0, R.yL - 1], 'f') + pfad([[0, R.yS + 6], [-0.3, R.yS + 6.9], [0.3, R.yS + 6.9]], 'v') + pfad([[0, R.yL - 4], [-0.3, R.yL - 4.9], [0.3, R.yL - 4.9]], 'v') + wort(0.4, R.yK + 14, 'Hosenbruch = Fadenlauf', 5, 'start', 90);
    for (const [n, y] of [['Hüftlinie', R.yH], ['Schrittlinie', R.yS], ['Knielinie', R.yK]]) { const [a, b] = quer(T.umriss, y); s += linie([a, y], [b, y], 'd') + wort(b - 0.6, y - 0.25, n, 4, 'end'); for (const [x, w] of [[a, -1], [b, 1]]) if (y !== R.yS) s += linie([x, y], [x + w * 0.6, y], 's'); }
    T.abnaeher.forEach((a) => { const d = SZENEN._.abn(a); s += pfad(d) + linie(a.m, d[1], 'd'); });
    if (T.falten) T.falten.forEach((q, i) => { const y0 = -0.9; s += linie([q.a, y0], [q.a, 9], 'n') + linie([q.b, y0], [q.b - 0.25, 9], 'n') + linie([q.a, 3], [q.b - 0.08, 3], 'f') + pfad([[q.a, 3], [q.a + 0.7, 2.75], [q.a + 0.7, 3.25]], 'v') + wort((q.a + q.b) / 2, 4, `Falte ${i + 1}`, 4, 'middle') + wort((q.a + q.b) / 2, 4.6, `${q.b - q.a} cm`, 4, 'middle'); });
    if (hinten && jeans) { const g = Teile.gesaessPlatz(R); s += pfad(g.form, 'd', true) + wort(g.m[0] + 0.3, g.m[1] + 5, 'Gesäßtasche', 4, 'middle') + wort((p.mitteO[0] + p.seiteO[0]) / 2, (p.mitteO[1] + p.seiteO[1]) / 2 + 1, 'Sattelnaht', 4, 'middle', Math.atan2(p.seiteO[1] - p.mitteO[1], p.seiteO[0] - p.mitteO[0]) * 180 / Math.PI); }
    else if (hinten && R.modell !== 'gummi') { const a = p.mitteO, c = p.seiteO, l = Math.hypot(c[0] - a[0], c[1] - a[1]), q = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], u = [-q[1], q[0]], m = [(a[0] + c[0]) / 2 + u[0] * 8, (a[1] + c[1]) / 2 + u[1] * 8]; const e = [m[0] - q[0] * 6.25, m[1] - q[1] * 6.25], g = [m[0] + q[0] * 6.25, m[1] + q[1] * 6.25]; s += linie(e, g, 'p') + wort(m[0], m[1] + 0.7, 'Paspeltasche 12,5 cm', 4, 'middle'); }
    if (!hinten && jeans) { const e = Teile.eingriff(R); s += pfad(e.kurve, 'p') + wort(e.a[0] - 0.4, e.a[1] + 3.5, 'Tascheneingriff', 4, 'end') + wort(e.a[0] - 0.4, e.a[1] + 4.1, 'erst nach dem Steppen ausschneiden', 3, 'end'); }
    else if (!hinten) { const f = SZENEN._.fl(R); s += linie(f.a, f.e, 'p') + wort(f.a[0] - 0.6, f.a[1] + 6, 'Flügeltasche', 4, 'start', 72); }
    if (!hinten && R.schlitz) { const i = T.mitte.findIndex((q) => q[1] >= o + R.schlitz), q = T.mitte[i]; s += linie([q[0] - 0.7, q[1]], [q[0] + 0.7, q[1]], 's') + wort(q[0] + 0.9, q[1] + 0.12, 'Schlitzende', 4); }
    const x = hinten ? 2 : 1.5, passt = ['gesaess', 'bauch', 'spitzeV', 'spitzeH'].filter((k) => R.m[k]).map((k) => `${{ gesaess: 'Gesäß', bauch: 'Bauch', spitzeV: 'Schrittspitze vorn', spitzeH: 'Schrittspitze hinten' }[k]} ${R.m[k] > 0 ? '+' : '-'}${zahl(Math.abs(R.m[k]))} cm`);
    s += wort(x, R.yS + 9, name, 11) + wort(x, R.yS + 10.2, '2 × im Oberstoff, gegengleich', 5) + wort(x, R.yS + 11.1, `Taille ${zahl(R.m.taille)}, Hüfte ${zahl(R.m.huefte)}, Form ${R.f.name}`, 5) + (ART_BAU(R) ? wort(x, R.yS + 12 + 0.9 + passt.length * 0.7, ART_BAU(R), 4) : '') + wort(x, R.yS + 12, 'außen: Schnittkante, gestrichelt: Nahtlinie', 5) + passt.map((t, i) => wort(x, R.yS + 12.9 + i * 0.7, t, 4)).join('');
    const k = Teile.kasten(z); return { s, name, umrisse: [z], x: k.x * 10 - 3, y: k.y * 10 - 3, w: k.w * 10 + 6, h: k.h * 10 + 6 };
  }
  // Ein Kleinteil: Schnittkante, Nahtlinie, Fadenlauf, Beschriftung
  function kleinteil(t) {
    let s = pfad(t.umriss, 's', true) + (t.naht ? pfad(t.naht, 'n', true) : ''); t.linien.forEach(([p, a]) => { s += pfad(p, a); }); t.worte.forEach(([x, y, w, g, an, wi]) => { s += wort(x, y, w, g, an, wi); });
    const k = Teile.kasten(t.umriss), flach = k.h < 3.4, tx = t.tx ?? k.x + k.w / 2, ty = t.ty ?? (flach ? k.y + k.h / 2 : t.faden && Math.abs(t.faden[0][1] - t.faden[1][1]) < 0.1 ? t.faden[0][1] - 1.2 : k.y + k.h / 2);
    if (flach) s += wort(tx, ty + 0.12, `${t.name}, ${t.wie}`, 3.6, 'middle');
    else {
      const [a, b] = t.faden, w = Math.atan2(b[1] - a[1], b[0] - a[0]), sp = (m, r) => pfad([m, [m[0] + Math.cos(r - 0.3) * 0.7, m[1] + Math.sin(r - 0.3) * 0.7], [m[0] + Math.cos(r + 0.3) * 0.7, m[1] + Math.sin(r + 0.3) * 0.7]], 'v'); s += linie(a, b, 'f') + sp(a, w) + sp(b, w + Math.PI);
      const platz = Math.min(k.w * 10 - 8, 90), z = [], um = (text, g, fett) => { let l = ''; for (const q of text.split(' ')) { if (l && breite(l + ' ' + q, g, fett) > platz * (t.eng || 0.72)) { z.push([l, g, fett]); l = ''; } l += (l ? ' ' : '') + q; } z.push([l, g, fett]); }; um(t.name, 4.4, true); um(t.wie, 3.4, false);
      let y = ty; z.forEach(([l, g, fett]) => { s += wort(tx, y, l, g, 'middle', 0, fett); y += g * 0.13; });
    }
    return { s, k };
  }
  // Kleinteile dicht auf Bögen packen. Jeder Bogen wird behandelt wie ein großes Schnittteil.
  function gepackt(liste, W, hoehen) {
    const g = 4, roh = liste.map((t) => (t.kleinteil ? { s: t.s, k: { x: (t.x + 3) / 10, y: (t.y + 3) / 10, w: (t.w - 6) / 10, h: (t.h - 6) / 10 }, umriss: t.umrisse[0], name: t.name } : { ...kleinteil(t), umriss: t.umriss, name: t.name }));
    return Teile.packe(roh.map((t) => ({ w: t.k.w * 10 + g, h: t.k.h * 10 + g })), W, hoehen).map((b) => {
      let s = ''; const umrisse = [], namen = []; for (const p of b.platz) { const t = roh[p.i], x0 = t.k.x * 10, y0 = t.k.y * 10, X = p.x + g / 2, Y = p.y + g / 2, m = p.quer ? [0, 1, -1, 0, X + y0 + t.k.h * 10, Y - x0] : [1, 0, 0, 1, X - x0, Y - y0]; s += `q ${m.map(f).join(' ')} cm\n${t.s}Q\n`; umrisse.push(t.umriss.map(([x, y]) => [(m[0] * x * 10 + m[2] * y * 10 + m[4]) / 10, (m[1] * x * 10 + m[3] * y * 10 + m[5]) / 10])); namen.push(t.name); }
      return { s, umrisse, namen: [...new Set(namen)], x: 0, y: 0, w: W, h: b.h };
    });
  }
  const ART_BAU = (R) => (R.tiefer0 ? `Bund ${zahl(R.tiefer0)} cm unter der Taille, ${R.formbund ? 'Formbund' : 'gerader Bund'}` : ''), KURZ = (R) => (R.yL < R.m.laenge ? `, ${zahl(R.m.laenge - R.yL)} cm kürzer` : '');
  const zahl = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
  const TITEL = { stoff: 'Klassische Stoffhose', bundfalte: 'Bundfaltenhose', jeans: 'Jeans', gummi: 'Hose mit Gummibund' };
  const ZUGABEN = { stoff: 'Seiten- und Innenbeinnaht 1,5 cm, Taille und vordere Mitte 1 cm, hintere Mitte oben 3 cm und im Bogen 1 cm, Saum 4 cm', jeans: 'alle langen Nähte, Gesäßnaht und Sattel 1,5 cm für die Kappnaht, Taille 1 cm, Saum 3 cm', gummi: 'Seiten- und Innenbeinnaht 1,5 cm, Taille und Mitte 1 cm, Saum 4 cm' }; ZUGABEN.bundfalte = ZUGABEN.stoff;
  // Liegt irgendein Stück des Teils auf diesem Blatt?
  function belegt(t, x, y) { const inn = (px, py) => { let c = false; for (const u of t.umrisse) for (let i = 0, j = u.length - 1; i < u.length; j = i++) if ((u[i][1] * 10 > py) !== (u[j][1] * 10 > py) && px < (u[j][0] - u[i][0]) * 10 * (py - u[i][1] * 10) / ((u[j][1] - u[i][1]) * 10) + u[i][0] * 10) c = !c; return c; }; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 34; j++) if (inn(x + B * i / 24, y + H * j / 34)) return true; return false; }

  const pruef = (x, y) => pfad([[x, y], [x + 10, y], [x + 10, y + 10], [x, y + 10]], 's', true) + wort(x + 5, y + 4.8, 'Prüfquadrat', 7, 'middle') + wort(x + 5, y + 5.8, 'genau 10 × 10 cm', 7, 'middle');
  const masse = (R) => `Taille ${zahl(R.m.taille)} cm, Hüfte ${zahl(R.m.huefte)} cm, Sitzhöhe ${zahl(R.m.sitz)} cm, Seitenlänge ${zahl(R.m.laenge)} cm, Form ${R.f.name}${KURZ(R)}`;

  // Alle A4-Blätter als PDF-Zeichenbefehle: erst das Prüfblatt, dann Vorder- und Hinterhose, dann die Kleinteile
  function seiten(R) {
    const n4 = (n) => H * n - UEBER * (n - 1), liste = Teile.klein(R), zuBreit = (t) => { const k = Teile.kasten(t.umriss); return Math.min(k.w, k.h) * 10 + 4 > B; }, klein = gepackt(liste.filter((t) => !zuBreit(t)), B, [1, 2, 3, 4, 5, 6, 7].map(n4)); klein.forEach((k, i) => { k.name = klein.length > 1 ? `Kleinteile ${i + 1}` : 'Kleinteile'; });
    // Was breiter ist als ein Blatt, wird wie die Hosenteile gekachelt
    const gross = liste.filter(zuBreit).map((t) => { const q = kleinteil(t); return { s: q.s, name: t.name, umrisse: [t.umriss], x: q.k.x * 10 - 3, y: q.k.y * 10 - 3, w: q.k.w * 10 + 6, h: q.k.h * 10 + 6 }; });
    const teile = [teil(R, false), teil(R, true), ...gross, ...klein], aus = [], plaene = [];
    teile.forEach((t, i) => {
      const sp = Math.ceil((t.w - UEBER) / (B - UEBER) - 1e-6), ze = Math.ceil((t.h - UEBER) / (H - UEBER) - 1e-6), ab = aus.length + 2; let n = 0;
      for (let z = 0; z < ze; z++) for (let s = 0; s < sp; s++) {
        const x = t.x + s * (B - UEBER), y = t.y + z * (H - UEBER); if (!belegt(t, x, y)) continue; n++;
        const ecke = (dx, dy) => [(RAND + dx) / 10, (RAND + dy) / 10], kleben = sp * ze > 1;
        aus.push(`q ${RAND} ${RAND} ${B} ${H} re W n 1 0 0 1 ${f(RAND - x)} ${f(RAND - y)} cm /T${i} Do Q\n` + pfad([ecke(0, 0), ecke(B, 0), ecke(B, H), ecke(0, H)], 'r', true) + (s < sp - 1 ? linie(ecke(B - UEBER, 0), ecke(B - UEBER, H), 'k') : '') + (z < ze - 1 ? linie(ecke(0, H - UEBER), ecke(B, H - UEBER), 'k') : '')
          + wort(1.4, 29.1, `Blatt ${aus.length + 2}: ${t.name}${kleben ? ` ${String.fromCharCode(65 + s)}${z + 1}` : ''}`, 3.4, 'start', 0, true) + wort(19.6, 29.1, kleben ? 'Nächstes Blatt an der grauen Linie anlegen und überlappend kleben' : 'Einzelnes Blatt, nichts zu kleben', 3, 'end', 0, false, 0.35));
      }
      const bl = n > 1 ? `Blatt ${ab} bis ${ab + n - 1}` : `Blatt ${ab}`;
      plaene.push(t.namen ? `${bl}: ${t.namen.join(', ')}` : `${bl}: ${t.name} in ${sp} Spalten (A bis ${String.fromCharCode(64 + sp)}) und ${ze} Reihen`);
    });
    let y = 2.8, k = wort(2, y, `Dein Schnitt: ${TITEL[R.modell]}`, 9, 'start', 0, true);
    const absatz = (text, g, fett, ein = 0) => { let z = ''; const los = () => { y += g * 0.14; k += wort(2 + ein, y, z, g, 'start', 0, fett); z = ''; }; for (const w of text.split(' ')) { if (z && breite(z + ' ' + w, g, fett) > 170 - ein * 10) los(); z += (z ? ' ' : '') + w; } los(); };
    y += 0.3; absatz(masse(R), 4.2); if (ART_BAU(R)) absatz(ART_BAU(R), 4.2); y += 0.7; k += pruef(2, y); y += 10.5;
    absatz('Zuerst nur dieses Blatt drucken und nachmessen.', 4.2, true); absatz('Stimmt das Quadrat nicht, stell den Druck auf 100 % oder „Tatsächliche Größe“ und schalte „An Seite anpassen“ aus.', 4); y += 0.2;
    for (const p of [...plaene, 'Spalten von links nach rechts, Reihen von oben nach unten', `Nahtzugaben sind enthalten: ${ZUGABEN[R.modell]}`, 'Einlage schneidest du ohne Nahtzugabe', ...(R.modell === 'gummi' ? [`Gummi: 4 cm breit, zum Anfang ${R.werte.gummi} cm lang, dann am Körper anpassen`] : []), 'Erst aus Nessel nähen, dann in den Oberstoff schneiden']) { y += 0.08; k += wort(2, y + 3.7 * 0.14, '•', 3.7); absatz(p, 3.7, false, 0.45); }
    return { teile, blaetter: [k, ...aus].map((s) => ({ s, w: 210, h: 297 })), anzahl: aus.length + 1, ende: y };
  }

  // Großer Bogen für den Copyshop: A0, alle Teile am Stück
  function bogen(R) {
    const lang = [teil(R, false), teil(R, true)].map((t) => ({ ...t, kleinteil: true })), prfg = { name: 'Prüfquadrat', kleinteil: true, s: pruef(0, 0) + wort(0, 11, TITEL[R.modell], 6, 'start', 0, true) + wort(0, 11.7, masse(R) + (ART_BAU(R) ? ', ' + ART_BAU(R) : ''), 3.4) + wort(0, 12.3, 'Druck in Originalgröße (100 %), Nahtzugaben enthalten', 3.4), umrisse: [[[0, 0], [12.4, 0], [12.4, 12.4], [0, 12.4]]], x: -3, y: -3, w: 130, h: 130 };
    const klein = Teile.klein(R), hoch = Math.max(1189, Math.ceil(Math.max(...lang.map((t) => t.h), ...klein.map((t) => { const k = Teile.kasten(t.umriss); return Math.max(k.w, k.h) * 10; })) + 28)), teile = gepackt([...lang, prfg, ...klein], 821, [hoch - 20]);
    return { teile, blaetter: teile.map((t, i) => { const h = Math.max(...t.umrisse.flat().map((q) => q[1])) * 10 < 570 ? 594 : hoch; return { s: `q 1 0 0 1 10 10 cm /T${i} Do Q\n${wort(2, (h - 4) / 10, `Bogen ${i + 1} von ${teile.length}: 84,1 × ${zahl(h / 10)} cm`, 4)}`, w: 841, h }; }), anzahl: teile.length };
  }

  // Echte PDF-Datei statt Browserdruck: nur so bleibt der Maßstab auch auf dem iPhone genau 1:1
  function pdf({ teile, blaetter }) {
    const obj = [], strom = (kopf, s) => `<< ${kopf} /Length ${s.length} >>\nstream\n${s}endstream`, n = blaetter.length, schrift = (name) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`, ab = 5 + teile.length;
    obj.push('<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>', `<< /Type /Pages /Count ${n} /Kids [${blaetter.map((_, i) => `${ab + i * 2} 0 R`).join(' ')}] >>`, schrift('Helvetica'), schrift('Helvetica-Bold'));
    teile.forEach((t) => obj.push(strom(`/Type /XObject /Subtype /Form /BBox [${f(t.x - 20)} ${f(t.y - 20)} ${f(t.x + t.w + 20)} ${f(t.y + t.h + 20)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >>`, t.s)));
    const bilder = teile.map((_, i) => `/T${i} ${5 + i} 0 R`).join(' ');
    blaetter.forEach((b, i) => obj.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(b.w * K)} ${f(b.h * K)}] /Contents ${ab + 1 + i * 2} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${bilder} >> >> >>`, strom('', `1 j 1 J ${f(K)} 0 0 ${f(-K)} 0 ${f(b.h * K)} cm\n${b.s}`)));
    let d = '%PDF-1.4\n'; const ort = obj.map((o, i) => { const p = d.length; d += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = d.length;
    d += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${ort.map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
    return Uint8Array.from(d, (c) => c.charCodeAt(0));
  }

  // Am Handy über „Teilen“ (dort stehen Drucken und Sichern), sonst als Datei
  async function drucke(R, gross) {
    const datei = new File([pdf(gross ? bogen(R) : seiten(R))], `Schnitt-${TITEL[R.modell].replace(/ /g, '-')}${gross ? '-Copyshop' : ''}.pdf`, { type: 'application/pdf' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [datei] })) { try { await navigator.share({ files: [datei] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = datei.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  return { seiten, bogen, pdf, drucke };
})();
