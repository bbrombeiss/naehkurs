# Ein weiteres Kleidungsstück hinzufügen

Die App ist ein Gerüst für beliebig viele Kurse. Die Hose ist der erste. Sobald ein zweiter Kurs eingetragen ist, erscheint auf der Startseite die Kursauswahl von selbst.

1. **Inhalt:** `kurs-hose.js` als Vorlage nehmen und zum Beispiel `kurs-bluse.js` anlegen. Die Datei setzt `KURSE.bluse = { titel, einstieg, schluss, lektionen, hilfe, material, quellen }`. `hilfe`, `material`, `quellen` und `stoff` dürfen fehlen.
2. **Animationen:** `szenen-bluse.js` anlegen und Szenen mit eigenen Namen in `SZENEN` eintragen, so wie in `szenen2.js`. Stoff, Naht, Schere, Bügeleisen, Nadel und Maßpfeile liefert `werkbank.js`. Vorhandene Szenen, etwa Paspeltasche oder Reißverschluss, lassen sich direkt wiederverwenden.
3. **Eintragen:** in `kurse.js` eine Zeile in `KURSLISTE` ergänzen:
   `{ id: 'bluse', stimme: 'stimme/bluse-', lektionen: 8, dateien: ['szenen-bluse.js', 'kurs-bluse.js'] }`
4. **Stimme:** je Lektion eine Datei, hier `stimme/bluse-1.js` bis `stimme/bluse-8.js`. Fehlt eine Aufnahme, läuft der Schritt ohne Stimme.
5. **Veröffentlichen:** `STAND` in `kurse.js` um eins erhöhen, ebenso die Zahl in `sw.js` und die beiden `?v=` in `index.html`.

Fortschritt, Notizen und Materialliste speichert die App für jeden Kurs getrennt. Körpermaße und Stofffarbe gelten für alle.
