// Verzeichnis aller Kurse. Ein neues Kleidungsstück braucht nur einen Eintrag hier und seine eigenen Dateien.
// Wie das geht, steht in NEUER-KURS.md.
const STAND = 10; // bei jeder Veröffentlichung um eins erhöhen, auch in sw.js
const KURSE = {}; // füllt jede Kursdatei selbst: KURSE.hose = { ... }
// Übernimmt einen Schritt aus der Stoffhose samt Aufnahme: Lektion und Schritt ab 1. Neu sein darf nur, was nicht vorgelesen wird, etwa masse.
const WIE = (l, s, neu = {}) => ({ ...KURSE.hose.lektionen[l - 1].schritte[s - 1], ton: `stimme/${l}`, ...neu });
const LEKTION = (l, neu = {}) => { const L = KURSE.hose.lektionen[l - 1]; return { ...L, schritte: L.schritte.map((_, i) => WIE(l, i + 1)), ...neu }; };
const KURSLISTE = [
  { id: 'hose', stimme: 'stimme/', aufnahmen: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], modell: 'stoff', dateien: ['hose3d.js', 'szenen.js', 'szenen2.js', 'szenen3.js', 'szenen-formbund.js', 'kurs-hose.js'] },
  { id: 'bundfalte', stimme: 'stimme/bundfalte-', aufnahmen: [1, 4, 10], modell: 'bundfalte', stoff: 'kamel', dateien: ['kurs-bundfalte.js'] },
  { id: 'jeans', stimme: 'stimme/jeans-', aufnahmen: [1, 2, 3, 4, 5, 6, 7, 8], modell: 'jeans', stoff: 'denim', dateien: ['szenen-jeansbund.js', 'kurs-jeans.js'] },
  { id: 'gummi', stimme: 'stimme/gummi-', aufnahmen: [1, 2, 4, 5, 6], modell: 'gummi', stoff: 'tanne', dateien: ['kurs-gummi.js'] },
];
const SKRIPTE = ['inhalte.js', 'schnitt.js', 'werkbank.js', ...KURSLISTE.flatMap((k) => k.dateien), 'teile.js', 'legeplan.js', 'klang.js', 'druck.js', 'anprobe.js', 'anprobe-bild.js', 'anprobe-seite.js', 'app.js'];
const AUFNAHMEN = KURSLISTE.flatMap((k) => k.aufnahmen.map((n) => `${k.stimme}${n}.js?v=${STAND}`));
