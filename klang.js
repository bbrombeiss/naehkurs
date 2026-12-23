// Stimme: spielt die fertigen Aufnahmen aus dem Ordner stimme/ ab.
const Klang = (function () {
  'use strict';
  let an = true; try { an = localStorage.getItem('hose.stimme') !== 'false'; } catch { /* privater Modus */ }
  let ctx = null, aktuell = null; const geladen = {};
  window.STIMME = window.STIMME || {};
  let ordner = KURSLISTE[0].stimme;
  // Eine Lektion hat eine eigene Datei, geladen wird erst bei Bedarf. Ein ganzer Pfad zeigt auf die Aufnahme eines anderen Kurses.
  const lade = (n, nr = typeof n === 'string' ? n : ordner + n) => n === null ? Promise.resolve() : (geladen[nr] = geladen[nr] || new Promise((gut) => { const s = document.createElement('script'); s.src = `${nr}.js?v=${STAND}`; s.onload = gut; s.onerror = () => { delete geladen[nr]; s.remove(); gut(); }; document.head.append(s); }));
  function start() {
    // Als Medienwiedergabe anmelden, sonst bleibt die Stimme bei stumm geschaltetem iPhone aus
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* ältere Geräte */ }
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch { ctx = null; }
  }
  function still() { const w = aktuell; aktuell = null; if (!w) return; clearTimeout(w.wache); if (w.quelle) { const t = ctx.currentTime; w.laut.gain.setValueAtTime(1, t); w.laut.gain.linearRampToValueAtTime(0, t + 0.1); w.quelle.onended = null; w.quelle.stop(t + 0.12); } }
  async function sprich(nr, text, fertig) {
    still(); if (!an || !ctx) return; const ich = aktuell = {}; await lade(nr); const roh = window.STIMME[text]; if (aktuell !== ich) return; if (!roh) { aktuell = null; if (fertig) fertig(); return; }
    const ende = () => { if (aktuell !== ich) return; clearTimeout(ich.wache); aktuell = null; if (fertig) fertig(); };
    const b = atob(roh), d = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) d[i] = b.charCodeAt(i);
    ctx.decodeAudioData(d.buffer, (ton) => { if (aktuell !== ich) return; ich.quelle = ctx.createBufferSource(); ich.quelle.buffer = ton; ich.laut = ctx.createGain(); ich.quelle.connect(ich.laut).connect(ctx.destination); ich.quelle.onended = ende; ich.quelle.start(); ich.wache = setTimeout(ende, ton.duration * 1000 + 1500); }, ende);
  }
  return { start, still, sprich, lade, set ordner(o) { ordner = o; }, get an() { return an; }, schalte() { an = !an; try { localStorage.setItem('hose.stimme', an); } catch { /* privater Modus */ } if (!an) still(); return an; } };
})();
