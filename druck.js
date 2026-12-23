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

  function teil(R, hinten) {
    const T = hinten ? R.hinten : R.vorn, p = T.p, z = hinten ? SZENEN._.zugH(R) : SZENEN._.zugV(R), xs = z.map((q) => q[0]), ys = z.map((q) => q[1]), name = hinten ? 'Hinterhose' : 'Vorderhose';
    let s = pfad(z, 's', true) + pfad(T.umriss, 'n', true);
    s += linie([0, 1], [0, R.yL - 1], 'f') + pfad([[0, R.yS + 6], [-0.3, R.yS + 6.9], [0.3, R.yS + 6.9]], 'v') + pfad([[0, R.yL - 4], [-0.3, R.yL - 4.9], [0.3, R.yL - 4.9]], 'v') + wort(0.4, R.yK + 14, 'Hosenbruch = Fadenlauf', 5, 'start', 90);
    for (const [n, y] of [['Hüftlinie', R.yH], ['Schrittlinie', R.yS], ['Knielinie', R.yK]]) { const [a, b] = quer(T.umriss, y); s += linie([a, y], [b, y], 'd') + wort(b - 0.6, y - 0.25, n, 4, 'end'); for (const [x, w] of [[a, -1], [b, 1]]) if (y !== R.yS) s += linie([x, y], [x + w * 0.6, y], 's'); }
    T.abnaeher.forEach((a) => { const d = SZENEN._.abn(a); s += pfad(d) + linie(a.m, d[1], 'd'); });
    if (hinten) { const a = p.mitteO, c = p.seiteO, l = Math.hypot(c[0] - a[0], c[1] - a[1]), q = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], u = [-q[1], q[0]], m = [(a[0] + c[0]) / 2 + u[0] * 8, (a[1] + c[1]) / 2 + u[1] * 8]; const e = [m[0] - q[0] * 6.25, m[1] - q[1] * 6.25], g = [m[0] + q[0] * 6.25, m[1] + q[1] * 6.25]; s += linie(e, g, 'p') + wort(m[0], m[1] + 0.7, 'Paspeltasche 12,5 cm', 4, 'middle'); }
    else { const seite = T.seite.reduce((a, q) => (Math.abs(q[1] - 18) < Math.abs(a[1] - 18) ? q : a)); s += linie([p.seiteO[0] - 4, 0], seite, 'p') + wort(p.seiteO[0] - 4.6, 6, 'Flügeltasche', 4, 'start', 72); }
    s += wort(hinten ? 2 : 1.5, R.yS + 9, name, 11) + wort(hinten ? 2 : 1.5, R.yS + 10.2, '2 × im Oberstoff, gegengleich', 5) + wort(hinten ? 2 : 1.5, R.yS + 11.1, `Taille ${R.m.taille}, Hüfte ${R.m.huefte}, Form ${R.f.name}`, 5) + wort(hinten ? 2 : 1.5, R.yS + 12, 'außen: Schnittkante, gestrichelt: Nahtlinie', 5);
    return { s, name, umriss: z, x: Math.min(...xs) * 10 - 3, y: Math.min(...ys) * 10 - 3, w: (Math.max(...xs) - Math.min(...xs)) * 10 + 6, h: (Math.max(...ys) - Math.min(...ys)) * 10 + 6 };
  }
  // Liegt irgendein Stück des Teils auf diesem Blatt?
  function belegt(t, x, y) { const inn = (px, py) => { let c = false; const u = t.umriss; for (let i = 0, j = u.length - 1; i < u.length; j = i++) if ((u[i][1] * 10 > py) !== (u[j][1] * 10 > py) && px < (u[j][0] - u[i][0]) * 10 * (py - u[i][1] * 10) / ((u[j][1] - u[i][1]) * 10) + u[i][0] * 10) c = !c; return c; }; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 34; j++) if (inn(x + B * i / 24, y + H * j / 34)) return true; return false; }

  // Alle Blätter als PDF-Zeichenbefehle: erst das Prüfblatt, dann beide Teile
  function seiten(R) {
    const teile = [teil(R, false), teil(R, true)], aus = [], plaene = [], z1 = (x) => x.toFixed(1).replace('.', ',');
    teile.forEach((t, i) => {
      const sp = Math.ceil((t.w - UEBER) / (B - UEBER)), ze = Math.ceil((t.h - UEBER) / (H - UEBER)); let n = 0;
      for (let z = 0; z < ze; z++) for (let s = 0; s < sp; s++) {
        const x = t.x + s * (B - UEBER), y = t.y + z * (H - UEBER); if (!belegt(t, x, y)) continue; n++;
        const ecke = (dx, dy) => [(RAND + dx) / 10, (RAND + dy) / 10];
        aus.push(`q ${RAND} ${RAND} ${B} ${H} re W n 1 0 0 1 ${f(RAND - x)} ${f(RAND - y)} cm /T${i} Do Q\n` + pfad([ecke(0, 0), ecke(B, 0), ecke(B, H), ecke(0, H)], 'r', true) + (s < sp - 1 ? linie(ecke(B - UEBER, 0), ecke(B - UEBER, H), 'k') : '') + (z < ze - 1 ? linie(ecke(0, H - UEBER), ecke(B, H - UEBER), 'k') : '')
          + wort(1.4, 29.1, `${t.name} ${String.fromCharCode(65 + s)}${z + 1}`, 3.4, 'start', 0, true) + wort(19.6, 29.1, 'Nächstes Blatt an der grauen Linie anlegen und überlappend kleben', 3, 'end', 0, false, 0.35));
      }
      plaene.push(`${t.name}: ${n} Blätter in ${sp} Spalten (A bis ${String.fromCharCode(64 + sp)}) und ${ze} Reihen`);
    });
    let y = 2.8, k = wort(2, y, 'Dein Hosenschnitt', 10, 'start', 0, true);
    const absatz = (text, g, fett, ein = 0) => { let z = ''; const los = () => { y += g * 0.145; k += wort(2 + ein, y, z, g, 'start', 0, fett); z = ''; }; for (const w of text.split(' ')) { if (z && breite(z + ' ' + w, g, fett) > 170 - ein * 10) los(); z += (z ? ' ' : '') + w; } los(); };
    y += 0.4; absatz(`Taille ${z1(R.m.taille)} cm, Hüfte ${z1(R.m.huefte)} cm, Sitzhöhe ${z1(R.m.sitz)} cm, Seitenlänge ${z1(R.m.laenge)} cm, Form ${R.f.name}`, 4.2);
    y += 0.8; k += pfad([[2, y], [12, y], [12, y + 10], [2, y + 10]], 's', true) + wort(7, y + 4.8, 'Prüfquadrat', 7, 'middle') + wort(7, y + 5.8, 'genau 10 × 10 cm', 7, 'middle'); y += 10.6;
    absatz('Zuerst nur dieses Blatt drucken und nachmessen.', 4.2, true); absatz('Stimmt das Quadrat nicht, stell den Druck auf 100 % oder „Tatsächliche Größe“ und schalte „An Seite anpassen“ aus.', 4.2); y += 0.3;
    for (const p of [...plaene, 'Spalten von links nach rechts, Reihen von oben nach unten', 'Nahtzugaben sind enthalten: Seiten- und Innenbeinnaht 1,5 cm, Taille und vordere Mitte 1 cm, hintere Mitte oben 3 cm und im Bogen 1 cm, Saum 4 cm', `Bund: 2 Streifen, fertig 4 cm hoch, jede Hälfte ${z1(R.werte.bundweite / 2)} cm lang, links dazu die Breite des Untertritts, hinten 3 cm Zugabe`, 'Erst aus Nessel nähen, dann in den Oberstoff schneiden']) { y += 0.12; k += wort(2, y + 3.9 * 0.145, '•', 3.9); absatz(p, 3.9, false, 0.45); }
    return { teile, blaetter: [k, ...aus], anzahl: aus.length + 1 };
  }

  // Echte PDF-Datei statt Browserdruck: nur so bleibt der Maßstab auch auf dem iPhone genau 1:1
  function pdf(R) {
    const { teile, blaetter } = seiten(R), obj = [], strom = (kopf, s) => `<< ${kopf} /Length ${s.length} >>\nstream\n${s}endstream`, n = blaetter.length, schrift = (name) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`, A4 = `0 0 ${f(210 * K)} ${f(297 * K)}`;
    obj.push('<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>', `<< /Type /Pages /Count ${n} /Kids [${blaetter.map((_, i) => `${7 + i * 2} 0 R`).join(' ')}] >>`, schrift('Helvetica'), schrift('Helvetica-Bold'));
    teile.forEach((t) => obj.push(strom(`/Type /XObject /Subtype /Form /BBox [${f(t.x - 20)} ${f(t.y - 20)} ${f(t.x + t.w + 20)} ${f(t.y + t.h + 20)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >>`, t.s)));
    blaetter.forEach((s, i) => obj.push(`<< /Type /Page /Parent 2 0 R /MediaBox [${A4}] /Contents ${8 + i * 2} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /T0 5 0 R /T1 6 0 R >> >> >>`, strom('', `1 j 1 J ${f(K)} 0 0 ${f(-K)} 0 ${f(297 * K)} cm\n${s}`)));
    let d = '%PDF-1.4\n'; const ort = obj.map((o, i) => { const p = d.length; d += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = d.length;
    d += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${ort.map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
    return Uint8Array.from(d, (c) => c.charCodeAt(0));
  }

  // Am Handy über „Teilen“ (dort stehen Drucken und Sichern), sonst als Datei
  async function drucke(R) {
    const datei = new File([pdf(R)], 'Hosenschnitt.pdf', { type: 'application/pdf' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [datei] })) { try { await navigator.share({ files: [datei] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = datei.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  return { seiten, pdf, drucke };
})();
