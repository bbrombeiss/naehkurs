# Ein weiteres Kleidungsstück hinzufügen

Die App ist ein Gerüst für beliebig viele Kurse. Bisher gibt es vier Hosen: klassisch, mit Bundfalten, Jeans und mit Gummibund. Jeder weitere Kurs erscheint von selbst in der Auswahl auf der Startseite.

1. **Inhalt:** `kurs-hose.js` als Vorlage nehmen und zum Beispiel `kurs-bluse.js` anlegen. Die Datei setzt `KURSE.bluse = { titel, einstieg, schluss, lektionen, hilfe, material, quellen }`. `hilfe`, `material`, `quellen` und `stoff` dürfen fehlen.
2. **Animationen:** `szenen-bluse.js` anlegen und Szenen mit eigenen Namen in `SZENEN` eintragen, so wie in `szenen2.js`. Stoff, Naht, Schere, Bügeleisen, Nadel und Maßpfeile liefert `werkbank.js`. Vorhandene Szenen, etwa Paspeltasche oder Reißverschluss, lassen sich direkt wiederverwenden.
3. **Eintragen:** in `kurse.js` eine Zeile in `KURSLISTE` ergänzen:
   `{ id: 'bluse', stimme: 'stimme/bluse-', aufnahmen: [1, 2, 3], stoff: 'nachtblau', dateien: ['szenen-bluse.js', 'kurs-bluse.js'] }`
   Bei Hosen kommt `modell` dazu: `stoff`, `bundfalte`, `jeans` oder `gummi`. Danach richten sich Schnitt, PDF und 3D-Bild.
4. **Stimme:** je Lektion mit neuen Texten eine Datei, hier `stimme/bluse-1.js` und so weiter. `aufnahmen` nennt genau die Lektionen, für die es eine Datei gibt. Fehlt dort eine Datei, lässt sich die App nicht mehr offline sichern.
5. **Veröffentlichen:** `STAND` in `kurse.js` um eins erhöhen, ebenso die Zahl in `sw.js` und die beiden `?v=` in `index.html`.

## Schritte wiederverwenden

`WIE(l, s)` übernimmt einen Schritt aus der Stoffhose samt Aufnahme, `LEKTION(l)` eine ganze Lektion (gezählt ab 1). Geändert werden darf dabei nur, was nicht vorgelesen wird, etwa `masse`. Beispiele stehen in `kurs-bundfalte.js` und `kurs-gummi.js`.

## Wo was liegt

- `schnitt.js`: rechnet Vorder- und Hinterhose für alle Modelle, samt Anpassung an die Figur
- `teile.js`: Bund, Besätze, Taschen und alle anderen Kleinteile
- `anprobe-seite.js`: Befund der Anprobe. Jede Meldung hat eine Stelle am Schnitt (`ORT`) und eine Änderung (`rat`), daraus entstehen Marke und Karte im Bild. Namen und Grenzen der Passformwerte stehen einmal in `schnitt.js` (`PASSNAMEN`, `PASSFORM`).
- `legeplan.js`: Legeplan und Stoffmenge, dazu die Startwerte je Modell (`vorgabe`) und die Grenzen der Regler unter „Zuschnitt“. Soll ein weiterer Kurs den Bereich bekommen, in `app.js` bei `zuschneiden` eintragen und in `teile.js` prüfen, ob alle Zugaben mitgehen. Eigene Nahtzugaben stehen in `R.zu` und wirken nur auf Druck und Legeplan, nie auf die Animationen. Die Jeans speichert ihre Zugaben getrennt.
- `druck.js`: macht daraus das PDF für A4 und für den Copyshop
- `anprobe.js`: Puppe und Stoffberechnung der digitalen Anprobe
- `anprobe-bild.js`: zeichnet Puppe und Hose
- `anprobe-seite.js`: Seite „Anprobe“ mit Bedienung und Befund

## Neue Hosenvarianten

Beinform, Leibhöhe, Bund und Länge stehen oben in `schnitt.js` als Listen (`FORMEN`, `LEIB`, `BUND`, `LAENGE`). Ein neuer Eintrag in `FORMEN` erscheint von selbst auf der Schnittseite, in der Anprobe und im PDF. Diese Listen gelten nur für das Modell `stoff`. Die Jeans hat eigene Listen in `JEANS` (`jform`, `jleib`, `jbund`, `jlang`, `dehnung`), damit sich beide Hosen nicht gegenseitig verstellen. Die Anprobe gibt es bisher nur für `stoff`. In `FORMEN` ist `luft` die Weite, die das Knie mindestens mehr hat als das Bein. Reicht der Schnitt in großen Größen nicht, gibt er am Knie und am Saum zu.

Die Animationen im Kurs zeigen die Grundform mit geradem Bund in der Taille. Den Formbund zeigen Zusatzlektionen, für die Stoffhose in `szenen-formbund.js`, für die Jeans in `szenen-jeansbund.js`, gezeichnet aus dem Schnitt mit den eingegebenen Maßen. Eine Lektion mit `extra: true` steht immer am Ende, zählt nicht zum Fortschritt und braucht keine Aufnahme. Lektionen ohne Aufnahme (Nummer fehlt in `aufnahmen`) laufen stumm.

Fortschritt, Notizen, Materialliste und Stofffarbe speichert die App für jeden Kurs getrennt. Körpermaße und Figuranpassung gelten für alle.

Die Texte, denen noch eine Aufnahme fehlt, stehen gesammelt in `SPRACHAUFNAHMEN.md`.

**Anprobe:** Es gibt sie für `stoff` und `jeans`. Bei der Jeans ist der Sattel ein eigenes Stoffteil (`netz` in `anprobe.js`), Nähte, Taschen und Waschung malt `maleJeans` in `anprobe-bild.js`. Waschungen stehen in `inhalte.js` mit `jeans: true`, `wasch` gibt an, wie stark Oberschenkel und Knie aufgehellt sind.
