// Verzeichnis aller Kurse. Ein neues Kleidungsstück braucht nur einen Eintrag hier und seine eigenen Dateien.
// Wie das geht, steht in NEUER-KURS.md.
const STAND = 2; // bei jeder Veröffentlichung um eins erhöhen, auch in sw.js
const KURSE = {}; // füllt jede Kursdatei selbst: KURSE.hose = { ... }
const KURSLISTE = [
  { id: 'hose', stimme: 'stimme/', lektionen: 10, dateien: ['hose3d.js', 'szenen.js', 'szenen2.js', 'kurs-hose.js'] },
];
const SKRIPTE = ['inhalte.js', 'schnitt.js', 'werkbank.js', ...KURSLISTE.flatMap((k) => k.dateien), 'klang.js', 'druck.js', 'app.js'];
const AUFNAHMEN = KURSLISTE.flatMap((k) => Array.from({ length: k.lektionen }, (_, i) => `${k.stimme}${i + 1}.js?v=${STAND}`));
