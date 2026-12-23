// Drehbare Hose in 3D. Weiten und Höhen kommen aus dem berechneten Schnitt.
const Hose3D = (function () {
  'use strict';
  const { klemm, sanft, mix, zahl, farbe } = Werkbank, NU = 128, NV = 150, PI = Math.PI, BUND = 4, VZ = -1;
  const glocke = (x, m, b) => Math.exp(-((x - m) * (x - m)) / (2 * b * b));
  let gl, prog, ort = {}, puffer = {}, leinwand, tex = [], letzteForm = '', letzteTex = '', netz = [], proj = null, aktuell = null, kaputt = false;

  const weiteBei = (t, y) => { // Breite des Schnittteils auf Höhe y
    const x = (k) => { for (let i = 1; i < k.length; i++) if ((k[i][1] - y) * (k[i - 1][1] - y) <= 0 && k[i][1] !== k[i - 1][1]) return k[i - 1][0] + (k[i][0] - k[i - 1][0]) * (y - k[i - 1][1]) / (k[i][1] - k[i - 1][1]); return k[k.length - 1][0]; };
    return x(t.seite) - x(t.innen);
  };
  // Oberfläche: Winkel th (−90° vorn, 0° Seite, 90° hinten, 180° innen), Höhe y in cm unter der Taille
  function flaeche(R, o) {
    const yS = R.yS, H = R.m.huefte, T = R.m.taille, yH = R.yH, g = o.gesaess || 0, r0 = T / (2 * PI), rh = (H + 2) / (2 * PI);
    const oben = weiteBei(R.vorn, yS + 3) + weiteBei(R.hinten, yS + 3), umf = [];
    for (let i = 0; i <= 60; i++) { const y = yS + 3 + (R.yL - yS - 3) * i / 60; umf.push(weiteBei(R.vorn, y) + weiteBei(R.hinten, y)); }
    const beinU = (y) => { const k = klemm((y - yS - 3) / (R.yL - yS - 3)) * 60, i = Math.min(59, Math.floor(k)); return mix(umf[i], umf[i + 1], k - i); };
    // u läuft um ein Bein: 0 vordere Mitte bzw. Innenbeinnaht, 0.25 vorderer Bruch, 0.5 Seitennaht, 0.75 hinterer Bruch, 1 hintere Mitte
    const aS = rh * 1.15;
    const f = (u, y) => {
      const tr = (u - 0.5) * PI, tb = (u - 0.5) * 2 * PI, s = Math.sin(tr), c = Math.cos(tr), hin = s > 0;
      // Rumpf: halbe Ellipse von der vorderen zur hinteren Mitte
      const n = sanft(klemm((y + 1) / (yH + 1))), a = mix(r0 * 1.16, aS, n), bt = mix(r0 * 0.8, rh * 0.8, n);
      const po = (2.1 + 2.4 * g) * glocke(y, yH - 0.5, 6.5) * (hin ? Math.pow(s, 1.5) * (1 - 0.35 * Math.pow(s, 14)) : 0), bauch = 1 * glocke(y, 9, 5.5) * (hin ? 0 : s * s);
      const cz = -0.5 + 0.7 * n, rx = a * Math.pow(c, 0.9), rz = cz + s * bt + po - bauch;
      // Bein: Ellipse mit zwei scharfen Brüchen
      const yy = Math.max(y, yS + 3), C = beinU(yy), kn = klemm((y - yS) / (R.yL - yS)), rb = C / (2 * PI), la = rb * 1.03, lb = rb * 0.95, lx0 = aS * 0.985 - la, lx = mix(lx0, Math.max(9.6, la + 1), sanft(kn * 1.15));
      const kante = rb * (R.modell === 'jeans' || R.modell === 'gummi' ? 0.03 : 0.2) * (Math.exp(-Math.abs(Math.abs(tb) - PI / 2) / 0.16));
      const cb = Math.cos(tb), sb = Math.sin(tb), innenW = Math.abs(tb) > PI / 2;
      let bx = lx + la * cb; if (innenW) bx = Math.max(bx, 0.12 + 0.5 * kn); const bz = mix(-1.5, 0.2, sanft(kn * 2.2)) - 0.7 * Math.sin(kn * PI) + (lb + kante * sanft((y - yS + 6) / 16)) * sb;
      const k0 = klemm((y - yS + 11) / 11), bog = 1 - Math.sqrt(1 - k0 * k0), weich = sanft((y - yS + 14) / 24), rand = Math.pow(Math.abs(s), 9), m = mix(weich, bog, rand);
      let x = mix(rx, bx, m), z = mix(rz, bz, m);
      // Falten der Passformbeispiele
      const fa = o.falten || 0;
      if (fa && o.art === 'schritt' && !hin) { const d = klemm(u * 2.3), w = Math.sin((y - yS + 1 + d * 12) * 1.35) * glocke(y, yS - 1 - d * 7, 5) * Math.sin(klemm(d * 1.05 + 0.1) * PI); z -= w * 0.8 * fa; }
      if (fa && o.art === 'flach' && hin) { const w = Math.sin((y - yS + Math.abs(u - 0.75) * 14) * 1.05) * glocke(y, yS + 5, 6) * Math.max(0, Math.sin((u - 0.5) * 2 * PI)); z += w * 1.2 * fa; }
      if (fa && o.art === 'stark' && hin) { const w = Math.sin((y - yS + 1 + (1 - u) * 22) * 1.3) * glocke(y, yS - 1, 5) * Math.sin(klemm((1 - u) * 2.6 + 0.08) * PI); z += w * 0.75 * fa; }
      if (R.modell === 'gummi') { const k = glocke(y, -1, 6) * 0.42 + 0.16 * glocke(y, 8, 7), w = Math.sin(u * PI * 34 + Math.sin(u * 41) * 0.9) * k; x += w * c * (1 - m); z += w * s * (1 - m); const v = 0.9 * glocke(y, 4, 5) * (1 - m); x += v * c; z += v * s; }
      if (R.modell === 'bundfalte' && !hin) { const v = 1.5 * glocke(y, 13, 9) * Math.exp(-(((u - 0.27) / 0.14) ** 2)); z -= v; const e = glocke(y, 2, 9) * 0.35; z -= e * Math.exp(-(((u - 0.25) / 0.02) ** 2)); }
      let yy2 = y; const hs = Math.max(0, hin ? s : 0); if (o.zug) yy2 += o.zug * hs * sanft(1 - (y + 5) / 20); if (o.saum) yy2 += o.saum * sb * sanft((y - R.yL + 9) / 9);
      return [x, yy2, z];
    };
    return f;
  }

  function baue(R, o) {
    const f = flaeche(R, o), p = new Float32Array((NU + 1) * (NV + 1) * 3), n = new Float32Array(p.length), uv = new Float32Array((NU + 1) * (NV + 1) * 2), ao = new Float32Array((NU + 1) * (NV + 1));
    for (let j = 0; j <= NV; j++) { const y = -BUND + (R.yL + BUND) * Math.pow(j / NV, 1.12); for (let i = 0; i <= NU; i++) { const q = f(i / NU, y), k = j * (NU + 1) + i; p.set(q, k * 3); uv[k * 2] = i / NU; uv[k * 2 + 1] = (y + BUND) / (R.yL + BUND); const e = Math.abs(i / NU - 0.5) * 2; ao[k] = 1 - 0.6 * sanft((e - 0.5) / 0.4) * sanft((y - R.yS + 3) / 8) * (1 - 0.55 * klemm((y - R.yS) / 70)) - 0.16 * glocke(y, R.yS - 1, 4) * sanft((e - 0.6) / 0.4); } }
    const P = (i, j) => (j * (NU + 1) + i) * 3, zu = (j) => p[P(0, j) + 1] > R.yS;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const a = P(i ? i - 1 : zu(j) ? NU - 1 : 0, j), b = P(i < NU ? i + 1 : zu(j) ? 1 : NU, j), c = P(i, Math.max(0, j - 1)), d = P(i, Math.min(NV, j + 1)), u = [0, 1, 2].map((k) => p[b + k] - p[a + k]), v = [0, 1, 2].map((k) => p[d + k] - p[c + k]);
      let q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...q) || 1; n.set(q.map((k) => k / l), P(i, j));
    }
    return { p, n, uv, ao, f };
  }

  // Details werden auf eine Textur gemalt: Nähte, Taschen, Schlitz, Schlaufen, Markierungen
  function male(R, F, seite, marken, nackt) {
    const c = document.createElement('canvas'), W = c.width = 1024, HH = c.height = 2048, g = c.getContext('2d'), cm = HH / (R.yL + BUND), Y = (y) => (y + BUND) * cm;
    const grund = nackt ? '#EADFC8' : F.ober, um = (R.m.huefte + 2) / 4, q = W / 2 / um, X = (u, d = 0) => u * W + d * q;
    g.fillStyle = grund; g.fillRect(0, 0, W, HH); g.lineCap = 'round'; g.lineJoin = 'round';
    const dk = farbe(grund, nackt ? -0.35 : -0.45), hell = farbe(grund, 0.16), zug = (p, f, w, d) => { g.strokeStyle = f; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); g.setLineDash([]); };
    const rinne = (p) => { zug(p, dk, 5); zug(p.map((q) => [q[0] + 4, q[1]]), hell, 2.5); };
    rinne([[X(0.5), Y(0)], [X(0.5), HH]]); for (const x of [2, W - 4]) zug([[x, 0], [x, HH]], dk, 5);
    zug([[0, Y(0)], [W, Y(0)]], dk, 6); zug([[0, Y(0) + 4], [W, Y(0) + 4]], hell, 3);
    const doppelt = (p, ab = 0.28) => { zug(p, F.faden, 2.4, [8, 5]); zug(p.map((e) => [e[0] + ab * q * 2, e[1] + ab * cm]), F.faden, 2.4, [8, 5]); };
    const schlaufe = (x) => { g.fillStyle = dk; g.fillRect(x - 16, Y(-4) - 2, 32, 4.9 * cm); g.fillStyle = farbe(grund, 0.1); g.fillRect(x - 12, Y(-4), 24, 4.7 * cm); };
    const bogenP = (a, b1, b2, z) => Schnitt.bez3(a, b1, b2, z, 16), fluegel = () => { rinne([[X(0.5, -4), Y(0)], [X(0.5, -0.4), Y(18)]]); zug([[X(0.5, -4.7), Y(0)], [X(0.5, -1.1), Y(18.2)]], F.faden, 2, [7, 4]); };
    if (!nackt && R.modell === 'jeans') {
      for (const y of [-3.6, -0.4]) zug([[0, Y(y)], [W, Y(y)]], F.faden, 2.6, [9, 5]);
      const k = bogenP([X(0.5, -9), Y(0)], [X(0.5, -8.6), Y(5)], [X(0.5, -5), Y(7.4)], [X(0.5), Y(7)]); rinne(k); zug(k.map((e) => [e[0] - 7, e[1] + 8]), F.faden, 2.4, [8, 5]); zug(k.map((e) => [e[0] - 15, e[1] + 17]), F.faden, 2.4, [8, 5]);
      const st = [[X(1), Y(7)], [X(0.75), Y(5.6)], [X(0.5), Y(3.6)]]; rinne(st); for (const d of [8, 18]) zug(st.map((e) => [e[0], e[1] + d]), F.faden, 2.4, [8, 5]);
      const m = X(1, -12), ta = [[m - 7 * q, Y(9.2)], [m + 7 * q, Y(10)], [m + 6.2 * q, Y(23)], [m, Y(25)], [m - 6.2 * q, Y(22.4)], [m - 7 * q, Y(9.2)]]; g.fillStyle = farbe(grund, 0.05); g.beginPath(); ta.forEach((e, i) => (i ? g.lineTo(...e) : g.moveTo(...e))); g.fill(); zug(ta, dk, 4); const in_ = (f) => ta.map((e) => [m + (e[0] - m) * f, Y(17) + (e[1] - Y(17)) * f]); zug(in_(0.95), F.faden, 2.4, [8, 5]); zug(in_(0.87), F.faden, 2.4, [8, 5]); zug([ta[0], ta[1]].map((e) => [e[0], e[1] + 26]), F.faden, 2.4, [8, 5]);
      for (const d of [6, 14]) zug([[W - d, Y(0)], [W - d, Y(R.yS)]], F.faden, 2.4, [8, 5]); zug([[X(0.5) - 9, Y(7)], [X(0.5) - 9, Y(20)]], F.faden, 2.4, [8, 5]); zug([[0, Y(R.yL - 1.4)], [W, Y(R.yL - 1.4)]], F.faden, 2.6, [9, 5]);
      if (seite === 1) for (const d of [3.6, 3]) zug([[X(0, d), Y(0.2)], [X(0, d), Y(11)], [X(0, d - 0.4), Y(12.8)], [X(0, d - 1.4), Y(14.2)], [X(0, 0.1), Y(15.2 - (3.6 - d))]], F.faden, 2.6, [9, 5]);
      g.fillStyle = '#C98B4B'; for (const e of [[X(0.5, -8.6), Y(0.9)], [X(0.5, -1), Y(6.6)]]) { g.beginPath(); g.arc(e[0], e[1], 7, 0, 7); g.fill(); } if (seite === 1) { g.beginPath(); g.arc(X(0, 1.2), Y(-2), 17, 0, 7); g.fill(); }
      for (const x of [X(0.27), X(0.5, 1.6), X(1)]) schlaufe(x);
    } else if (!nackt && R.modell === 'gummi') {
      fluegel(); for (const y of [-3, -2, -1]) zug([[0, Y(y)], [W, Y(y)]], F.faden, 2, [7, 5]); for (let i = 0; i < 46; i++) { const x = (i + 0.5) / 46 * W, l = 2 + ((i * 7) % 5) * 0.9; zug([[x, Y(0.2)], [x + (i % 3 - 1) * 5, Y(l)]], farbe(grund, -0.26), 3); zug([[x + 5, Y(-3.8)], [x + 5, Y(-0.3)]], farbe(grund, -0.2), 2.5); }
    } else if (!nackt) {
      fluegel();
      if (R.modell === 'bundfalte') { zug([[X(0.25), Y(0)], [X(0.25), Y(7)]], farbe(grund, -0.7), 6); zug([[X(0.25) - 7, Y(0)], [X(0.25) - 5, Y(9)]], hell, 5); zug([[X(0.25, 3.4), Y(0)], [X(0.25, 3.1), Y(6)]], farbe(grund, -0.65), 5); zug([[X(0.25, 3.4) - 6, Y(0)], [X(0.25, 3.1) - 5, Y(7.5)]], hell, 4); }
      for (const [d, l] of [[-9.5, 11], [-15.5, 9]]) rinne([[X(1, d - 0.4), Y(0)], [X(1, d), Y(l)]]);
      const t = [[X(1, -6), Y(8.8)], [X(1, -18.5), Y(8.4)]]; zug(t, farbe(grund, -0.65), 8); for (const d of [-9, 9]) { zug(t.map((e) => [e[0], e[1] + d * 1.5]), dk, 2.5); zug(t.map((e) => [e[0], e[1] + d * 0.8]), hell, 7); }
      if (seite === 0) zug([[X(0, 3.5), Y(0.2)], [X(0, 3.5), Y(12.5)], [X(0, 3.2), Y(14.6)], [X(0, 2.2), Y(16.4)], [X(0, 0.1), Y(17.6)]], F.faden, 3, [9, 5]);
      for (const x of [X(0.25, 1), X(0.5, 1.6), X(1)]) schlaufe(x);
    }
    for (const m of marken || []) {
      if (m.y !== undefined) { if (m.band) { g.fillStyle = '#F6C445'; g.fillRect(0, Y(m.y) - 11, W * m.n, 22); g.fillStyle = '#4A3500'; for (let x = 0; x < W * m.n; x += 12) g.fillRect(x, Y(m.y) - 11, 2, x % 60 ? 7 : 14); } else zug([[0, Y(m.y)], [W, Y(m.y)]], m.f || '#C2410C', 5); }
      if (m.u !== undefined) { if (m.band) { g.fillStyle = '#F6C445'; g.fillRect(X(m.u) - 13, Y(m.von), 26, (m.bis - m.von) * cm * m.n); g.fillStyle = '#4A3500'; for (let y = 0; y < (m.bis - m.von) * cm * m.n; y += 10) g.fillRect(X(m.u) - 13, Y(m.von) + y, y % 50 ? 9 : 18, 2); } else zug([[X(m.u), Y(0)], [X(m.u), HH]], m.f || '#33413F', 5); }
    }
    return c;
  }

  const VS = `#version 300 es
  in vec3 p,n;in vec2 uv;in float ao;uniform mat4 M;uniform mat3 N;uniform float sp;out vec3 vn;out vec2 vu;out float va;out float vy;
  void main(){vec3 q=vec3(p.x*sp,-p.y,-p.z),m=vec3(n.x*sp,-n.y,-n.z);gl_Position=M*vec4(q,1.);vn=N*m;vu=uv;va=ao;vy=p.y;}`;
  const FS = `#version 300 es
  precision highp float;in vec3 vn;in vec2 vu;in float va;in float vy;uniform sampler2D t;uniform vec3 fu;uniform float vz;uniform vec2 gr;out vec4 o;
  void main(){vec3 n=normalize(vn)*vz;bool in_=!gl_FrontFacing;if(in_)n=-n;vec3 c=in_?fu:texture(t,vu).rgb;c=pow(c,vec3(2.2));
  vec2 w=vu*gr;float d=w.x+w.y,fw=fwidth(d);c*=1.+.10*sin(d*6.2832)*(1.-smoothstep(.25,.7,fw));
  vec3 l=normalize(vec3(-.55,.62,.72)),l2=normalize(vec3(.85,.1,.35));float a=max(0.,(dot(n,l)+.28)/1.28),b=max(0.,dot(n,l2)),r=pow(1.-max(0.,n.z),3.);
  float A=in_?mix(.25,.6,smoothstep(9.,-4.,vy)):va;vec3 k=c*(a*1.28*vec3(1.05,1.,.95)+b*.2*vec3(.8,.95,1.1)+.24*vec3(.85,.95,1.))*A+(c*.5+.02)*r*.55*A;o=vec4(pow(k,vec3(.4545)),1.);}`;

  function start() {
    leinwand = document.createElement('canvas'); gl = leinwand.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) { kaputt = true; return; }
    leinwand.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; letzteForm = letzteTex = ''; tex = []; puffer = {}; });
    const s = (t, q) => { const x = gl.createShader(t); gl.shaderSource(x, q); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, s(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    ['M', 'N', 'sp', 't', 'fu', 'vz', 'gr'].forEach((k) => { ort[k] = gl.getUniformLocation(prog, k); }); ['p', 'n', 'uv', 'ao'].forEach((k) => { ort['a' + k] = gl.getAttribLocation(prog, k); puffer[k] = gl.createBuffer(); });
    const ix = new Uint16Array(NU * NV * 6); let k = 0; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; ix.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
    puffer.ix = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, puffer.ix); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    tex = [gl.createTexture(), gl.createTexture()]; gl.enable(gl.DEPTH_TEST);
  }

  // o: { R, stoffe, w, h, dpr, dreh, neig, von, bis, marken, nackt, gesaess, falten, art, zug, senken, saum }
  function bild(o) {
    if (kaputt) return null; try { if (!gl) start(); } catch (e) { console.warn(e); kaputt = true; } if (kaputt) return null;
    const { R } = o, W = Math.round(o.w * o.dpr), H = Math.round(o.h * o.dpr); if (W < 2 || H < 2) return null;
    if (leinwand.width !== W || leinwand.height !== H) { leinwand.width = W; leinwand.height = H; }
    const r2 = (x) => Math.round((x || 0) * 50) / 50, kf = [JSON.stringify(R.m), r2(o.gesaess), r2(o.falten), o.art, r2(o.zug), r2(o.senken), r2(o.saum)].join('|');
    if (kf !== letzteForm) { letzteForm = kf; aktuell = baue(R, o); for (const [k, d] of [['p', aktuell.p], ['n', aktuell.n], ['uv', aktuell.uv], ['ao', aktuell.ao]]) { gl.bindBuffer(gl.ARRAY_BUFFER, puffer[k]); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); } }
    const kt = [JSON.stringify(R.m), o.stoffe.ober, !!o.nackt, JSON.stringify((o.marken || []).map((m) => ({ ...m, n: r2(m.n) })))].join('|');
    if (kt !== letzteTex) { letzteTex = kt; for (const i of [0, 1]) { gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, male(R, o.stoffe, i, o.marken, o.nackt)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); } }
    // Kamera: Zylinderblick mit leichter Perspektive
    const von = o.von ?? -8, bis = o.bis ?? R.yL + 7, my = (von + bis) / 2, hoch = Math.max((bis - von) / 2, (o.breit || 46) / 2 * H / W), asp = W / H, ab = 260, fl = ab / hoch, cy = Math.cos(o.dreh), sy = Math.sin(o.dreh), cx = Math.cos(o.neig || 0.1), sx = Math.sin(o.neig || 0.1);
    const rot = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]], t = [0, my * cx, -ab + my * sx]; // Zeilen
    const M = new Float32Array(16); const zn = 60, zf = 460, P2 = (zf + zn) / (zn - zf), P3 = 2 * zf * zn / (zn - zf);
    for (let i = 0; i < 3; i++) { M[i * 4] = fl / asp * rot[0][i]; M[i * 4 + 1] = fl * rot[1][i]; M[i * 4 + 2] = P2 * rot[2][i]; M[i * 4 + 3] = -rot[2][i]; }
    M[12] = 0; M[13] = fl * t[1]; M[14] = P2 * t[2] + P3; M[15] = -t[2];
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
    for (const [k, n] of [['p', 3], ['n', 3], ['uv', 2], ['ao', 1]]) { gl.bindBuffer(gl.ARRAY_BUFFER, puffer[k]); gl.enableVertexAttribArray(ort['a' + k]); gl.vertexAttribPointer(ort['a' + k], n, gl.FLOAT, false, 0, 0); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, puffer.ix); gl.uniformMatrix4fv(ort.M, false, M);
    gl.uniformMatrix3fv(ort.N, false, new Float32Array([rot[0][0], rot[1][0], rot[2][0], rot[0][1], rot[1][1], rot[2][1], rot[0][2], rot[1][2], rot[2][2]]));
    const fu = zahl('#D8C9A6').map((v) => v / 255); gl.uniform3f(ort.fu, ...fu); gl.uniform2f(ort.gr, 330, 520); gl.uniform1i(ort.t, 0);
    for (const i of [0, 1]) { const sp = i ? 1 : -1; gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.uniform1f(ort.sp, sp); gl.uniform1f(ort.vz, VZ); gl.frontFace(sp > 0 ? gl.CCW : gl.CW); gl.drawElements(gl.TRIANGLES, NU * NV * 6, gl.UNSIGNED_SHORT, 0); }
    proj = (s, u, y) => { const q = aktuell.f(u, y), v = [q[0] * s, -q[1], -q[2], 1], z = [0, 1, 2, 3].map((r) => M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r]); return [(z[0] / z[3] * 0.5 + 0.5) * o.w, (0.5 - z[1] / z[3] * 0.5) * o.h]; };
    return leinwand;
  }
  return { bild, punkt: (s, u, y) => (proj ? proj(s, u, y) : [0, 0]) };
})();
