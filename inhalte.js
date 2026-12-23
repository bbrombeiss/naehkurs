// Alle Texte der App. Hier kannst du alles gefahrlos anpassen.

const GRUSS = {
  titel: 'Frohe Weihnachten, Mama!',
  text: [
    'Du kannst das Handwerk längst. Hier kommt ein Kurs nur für Hosen, vom ersten Maß bis zur Bügelfalte.',
    'Leg dir dein Maßband bereit und such dir einen Stoff aus.',
  ],
  unterschrift: '', // optional, erscheint unter dem Gruß
};

// Stoffe zur Auswahl. ober: rechte Seite, links: linke Seite, faden: sichtbare Stiche
const STOFFE = {
  aubergine: { name: 'Aubergine', ober: '#5A2747', links: '#A98699', faden: '#F2C9A0' },
  nachtblau: { name: 'Nachtblau', ober: '#23365E', links: '#8D9CBA', faden: '#F0C987' },
  tanne: { name: 'Tannengrün', ober: '#1F4D40', links: '#8FB0A4', faden: '#F2D08C' },
  kamel: { name: 'Kamel', ober: '#A9783F', links: '#DCC39F', faden: '#FFF3DC' },
  graphit: { name: 'Graphit', ober: '#3D4147', links: '#A0A5AC', faden: '#F3C78F' },
};

// text und kniff werden vorgelesen. Die Aufnahmen liegen in stimme/ unter genau diesem Text.
// Wer hier etwas ändert, braucht eine neue Aufnahme, sonst bleibt es an der Stelle still.
// masse: nur zum Lesen · szene: Name der Animation in szenen.js
const LEKTIONEN = [
  {
    id: 'schnitt', titel: 'Maß und Schnitt', kurz: 'Grundschnitt nach Körpermaßen',
    andere: 'Mit den Formen Schmal, Gerade und Marlene ändern sich nur Knie- und Saumweite. Für Bundfalten drehst du die Vorderhose am Knie auf und legst die Mehrweite in den Hosenbruch.',
    schritte: [
      { titel: 'Maß nehmen', szene: 'mass', text: 'Bind ein schmales Band um die Taille. Miss dann Taillenumfang, Hüftumfang an der stärksten Stelle, Hüfttiefe, Seitenlänge bis zum Boden und die Sitzhöhe.', masse: ['Hüfttiefe: Taille bis stärkste Stelle, an der Seite', 'Sitzhöhe: im Sitzen, Taille bis Stuhlfläche', 'Schrittnaht: vordere Taille durch den Schritt bis hintere Taille'], kniff: 'Miss auch die ganze Schrittnahtlänge. Mit ihr prüfst du später, ob der Schnitt zum Körper passt.' },
      { titel: 'Grundgerüst', szene: 'geruest', text: 'Zeichne den Hosenbruch als Senkrechte. Rechtwinklig dazu kommen Taille, Hüftlinie, Schrittlinie, Knie und Saum. Die Schrittlinie liegt einen Zentimeter tiefer als die gemessene Sitzhöhe.', masse: ['Schrittlinie: Sitzhöhe + 1 cm', 'Knie: Mitte zwischen Schritt und Saum, 5 cm höher'], kniff: 'Alles bezieht sich auf den Hosenbruch. Er läuft immer im Fadenlauf.' },
      { titel: 'Vorderhose', szene: 'vorderhose', text: 'Vom Bruch zur vorderen Mitte trägst du ein Zwölftel des Hüftumfangs plus 1,5 cm ab. Die Vorderhose ist ein Viertel des Hüftumfangs plus 0,5 cm breit. Die Schrittspitze steht ein Sechzehntel plus 0,5 cm über.', masse: ['Schrittbogen: 3 cm Abstand zur Ecke', 'Vordere Mitte an der Taille 1 cm einstellen'], kniff: 'Schrittbogen und Innenbeinnaht treffen sich an der Spitze im rechten Winkel. Dann läuft die Kurve später ohne Ecke durch.' },
      { titel: 'Hinterhose', szene: 'hinterhose', text: 'Die Hinterhose zeichnest du auf die Vorderhose. Die hintere Mitte steht schräg und wird an der Taille 2 cm angehoben. Die Schrittspitze wird deutlich länger und liegt etwas tiefer.', masse: ['Hüftbreite: ein Viertel Hüftumfang + 1,5 cm', 'Knie und Saum: je Seite 1 cm breiter als vorn'], kniff: 'Schräge und Anhebung geben die Länge zum Sitzen. Je stärker das Gesäß, desto schräger die Mitte.' },
      { titel: 'Taille und Abnäher', szene: 'abnaeherSchnitt', text: 'Verteil den Unterschied zwischen Hüfte und Taille auf Seitennaht, Mitte und Abnäher. Vorn liegt ein Abnäher im Bruch, hinten sind es zwei. Der Abnäher näher an der hinteren Mitte ist der längere.', masse: ['Vorn: 10 cm lang', 'Hinten: 12 cm und 10 cm lang'], kniff: 'Mehr als 2,5 cm pro Abnäher gibt Tüten. Nimm dann lieber einen Abnäher mehr.' },
      { titel: 'Schnitt kontrollieren', szene: 'schnittpruefung', text: 'Leg Vorder- und Hinterhose an den Nähten aneinander. Die Schrittkurve muss an der Innenbeinnaht ohne Ecke weiterlaufen. Die hintere Innenbeinnaht ist bis zum Knie 5 mm kürzer. Das ist gewollt und wird später gedehnt.', masse: ['Seitennähte gleich lang', 'Taille läuft an der Seitennaht glatt durch'], kniff: 'Vergleich die Schrittkurve mit deiner gemessenen Schrittnaht. Ist sie kürzer als das Körpermaß, verlängere zuerst die hintere Schrittspitze.' },
    ],
  },
  {
    id: 'passform', titel: 'Passform am Nesselmodell', kurz: 'Falten lesen und Schnitt ändern',
    andere: 'Das Falten-Lesen gilt für jede Hose, auch für gekaufte Schnitte. Bei Stretchstoffen brauchst du weniger Weite und solltest das Modell aus ähnlich dehnbarem Stoff nähen.',
    schritte: [
      { titel: 'Nesselmodell nähen', szene: 'nessel', text: 'Näh die Hose zuerst aus Nessel, mit langen Stichen und ohne Taschen. Zeichne Hosenbruch, Hüftlinie und Knielinie außen auf. Die Hüftlinie muss rundum waagerecht liegen, der Bruch senkrecht fallen.', masse: ['Stichlänge 4 mm', 'Bund als festes Band aufsteppen'], kniff: 'Zieh zur Anprobe die Schuhe an, die später dazu getragen werden.' },
      { titel: 'Züge im Schritt', szene: 'zuege', text: 'Strahlen vom Schritt Querfalten zur Hüfte, ist es dort zu eng oder die Schrittkurve zu kurz. Lass zuerst an den Seitennähten aus. Bleiben die Züge, verlängere die Schrittspitzen.', masse: ['Schrittspitzen: in Schritten von 0,5 cm', 'Innenbeinnaht bis zum Knie angleichen'], kniff: 'Ändere immer nur eine Stelle und probier dann neu an.' },
      { titel: 'Starkes Gesäß', szene: 'gesaessStark', text: 'Zieht der Bund hinten nach unten, fehlt Länge über dem Gesäß. Schneide die Hinterhose an der Hüftlinie von der Mitte bis kurz vor die Seitennaht ein und dreh sie auf. Gleich die hintere Mitte neu aus.', masse: ['Aufdrehen: 1 bis 2,5 cm', 'Schrittspitze bei Bedarf verlängern'], kniff: 'Durch das Aufdrehen wird die Mitte schräger und länger. Genau das braucht das Gesäß beim Sitzen.' },
      { titel: 'Flaches Gesäß', szene: 'gesaessFlach', text: 'Hängt unter dem Gesäß Stoff in Falten, ist die Hinterhose zu lang und zu schräg. Leg an der Hüftlinie einen Keil zu, breit an der Mitte und auslaufend zur Seitennaht. Nimm auch Abnäherinhalt weg.', masse: ['Keil: 1 bis 2 cm an der hinteren Mitte', 'Schrittspitze etwas kürzen'], kniff: 'Steck den Keil direkt am Körper ab. Dann siehst du sofort, wann der Bruch wieder gerade fällt.' },
      { titel: 'Änderungen übertragen', szene: 'uebertragen', text: 'Übertrag jede Änderung vom Nessel auf den Papierschnitt. Zeichne die Linien neu aus und miss danach alle Nähte, die aufeinandertreffen, noch einmal nach.', masse: ['Seitennaht, Innenbeinnaht, Bundweite', 'Passzeichen an Knie und Hüfte neu setzen'], kniff: 'Schreib Datum und Änderung auf den Schnitt. So wird er mit jeder Hose besser.' },
    ],
  },
  {
    id: 'zuschnitt', titel: 'Zuschnitt und Einrichten', kurz: 'Fadenlauf, Zugaben, Einlage',
    andere: 'Für Samt und Cord legst du alle Teile in Strichrichtung. Bei Karo und Streifen gleichst du an Hüftlinie und Seitennaht ab und schneidest einlagig zu.',
    schritte: [
      { titel: 'Stoff vorbereiten', szene: 'daempfen', text: 'Dämpf den ganzen Stoff vor dem Zuschnitt gleichmäßig ab und lass ihn flach auskühlen. So springt die Hose später beim Bügeln nicht mehr ein.', masse: ['Wolle: Dampf und Bügeltuch', 'Baumwolle und Leinen: vorwaschen'], kniff: 'Häng warmen Stoff nie über eine Kante, sonst verzieht er sich.' },
      { titel: 'Auflegen und zuschneiden', szene: 'auflegen', text: 'Leg den Stoff rechts auf rechts. Richte den Hosenbruch parallel zur Webkante aus und miss an beiden Enden nach. Zeichne die Nahtzugaben an und schneide mit langen, ruhigen Schnitten.', masse: ['Seiten- und Innenbeinnaht: 1,5 cm', 'Hintere Mitte: oben 3 cm, im Bogen 1 cm', 'Taille und vordere Mitte 1 cm, Saum 4 cm'], kniff: 'Die breite Zugabe oben an der hinteren Mitte ist deine Reserve, falls die Hose später weiter werden soll.' },
      { titel: 'Durchschlagen', szene: 'durchschlagen', text: 'Markier Hosenbruch, Abnäher, Tascheneingriffe und Passzeichen mit Durchschlagstichen. Zieh die Lagen vorsichtig auseinander und schneide die Fäden dazwischen durch.', masse: ['Heftgarn, doppelt und ohne Knoten', 'Knipse höchstens 4 mm tief'], kniff: 'Kreide verschwindet beim Dressieren im Dampf. Fäden bleiben.' },
      { titel: 'Fixieren und versäubern', szene: 'fixieren', text: 'Fixier Bund, Schlitzbesatz, Paspeln und Tascheneingriffe. Versäubere dann Seiten-, Innenbein- und Schrittnähte einzeln, solange die Teile noch flach liegen. Die Taille bleibt offen.', masse: ['Einlage im Fadenlauf des Teils', 'Erst eine Probe auf einem Reststück'], kniff: 'Setz das Bügeleisen auf und heb es wieder an. Beim Schieben verzieht sich die Einlage.' },
    ],
  },
  {
    id: 'dressieren', titel: 'Abnäher und Dressieren', kurz: 'Form mit Dampf statt mit Nähten',
    andere: 'Je schmaler das Bein, desto mehr bringt das Dressieren. Weite Marlenehosen brauchen es kaum. Reines Polyester nimmt fast keine Form an.',
    schritte: [
      { titel: 'Abnäher nähen', szene: 'abnaeher', text: 'Steppe vom breiten Ende zur Spitze. Die letzten drei Stiche liegen genau auf der Bruchkante. Verknote die Fäden, statt zu verriegeln. Bügel den Abnäher zur Mitte, über einem Bügelkissen.', masse: ['Spitze flach auslaufen lassen'], kniff: 'Schieb beim Bügeln einen Papierstreifen unter den Abnäher, damit er sich rechts nicht abdrückt.' },
      { titel: 'Hinterhose dressieren', szene: 'dressierenH', text: 'Leg die Hinterhose im Bruch zusammen. Dehn mit Dampf die Innenbeinnaht zwischen Schritt und Knie. Die Mehrweite schiebst du zum Bruch und bügelst sie unter dem Gesäß ein. Der Bruch wird dort leicht hohl.', masse: ['Dehnen: etwa 5 mm', 'Danach liegen lassen, bis der Stoff kalt ist'], kniff: 'Beide Hinterhosen gleich formen. Leg sie danach aufeinander und vergleich die Kurven.' },
      { titel: 'Vordere Bügelfalte', szene: 'falteV', text: 'Leg die Vorderhose links auf links, Seitennaht auf Innenbeinnaht. Bügel die Falte vom Saum bis zum Abnäher ein, mit Tuch und viel Druck. Jetzt geht das leichter als an der fertigen Hose.', masse: ['Die Falte liegt genau im Fadenlauf'], kniff: 'Drück den Dampf mit einem Holzklotz aus dem Stoff. Dann steht die Falte viel länger.' },
    ],
  },
  {
    id: 'paspel', titel: 'Paspeltasche hinten', kurz: 'Zwei Paspeln, scharfe Ecken',
    andere: 'Für eine Leistentasche nimmst du nur unten einen Streifen und machst ihn doppelt so breit. Mit Knopf und Schlaufe wird daraus die klassische Gesäßtasche.',
    schritte: [
      { titel: 'Eingriff anzeichnen', szene: 'paspel1', text: 'Zeichne den Eingriff parallel zur Taille an, mittig zu den Abnähern. Bügel links einen Streifen Einlage dahinter. Er steht rundum 2 cm über.', masse: ['Eingriff: 12 bis 13 cm lang', 'Etwa 8 cm unter der Taille'], kniff: 'Markier Anfang und Ende mit langen Querstrichen. Dann triffst du sie beim Steppen genau.' },
      { titel: 'Paspeln vorbereiten', szene: 'paspel2', text: 'Schneide zwei Streifen im Fadenlauf, viermal so breit wie die fertige Paspel. Fixier sie und bügel sie links auf links zur Hälfte. Zeichne genau in der Mitte die Stepplinie an.', masse: ['Paspel 5 mm: Streifen 2 cm breit', 'Länge: Eingriff + 3 cm'], kniff: 'Bei Karo schneidest du die Paspeln schräg oder genau im Muster zu. Dazwischen sieht es nach Versehen aus.' },
      { titel: 'Paspeln aufsteppen', szene: 'paspel3', text: 'Leg beide Paspeln mit den offenen Kanten an die Eingriffslinie. Die Bruchkanten zeigen nach außen. Steppe genau in der Paspelmitte und genau so lang wie der Eingriff. Verriegle Anfang und Ende.', masse: ['Abstand der Nähte: 1 cm', 'Kurze Stiche, 2 mm'], kniff: 'Dreh das Teil um. Die beiden Nähte müssen gleich lang und genau parallel sein. Erst dann darf die Schere ran.' },
      { titel: 'Einschneiden', szene: 'paspel4', text: 'Schneide von links genau zwischen den Nähten auf. Einen Zentimeter vor dem Ende schneidest du schräg in die Ecken, bis dicht an den letzten Stich. Die Paspeln selbst bleiben ganz.', masse: ['Dreiecke: 1 cm lang'], kniff: 'Hör genau einen Faden vor dem letzten Stich auf. Zu kurz eingeschnitten gibt Falten in der Ecke, zu weit gibt ein Loch.' },
      { titel: 'Wenden und Ecken sichern', szene: 'paspel5', text: 'Zieh Paspeln und Dreiecke nach innen. Hefte die Paspeln mit Schrägstichen zusammen. Klapp dann die Hose zurück und steppe jedes Dreieck mehrmals auf den Paspelenden fest.', masse: ['Naht dicht an der Bruchkante des Dreiecks'], kniff: 'Die Heftstiche bleiben drin, bis die Hose fertig gebügelt ist.' },
      { titel: 'Taschenbeutel', szene: 'paspel6', text: 'Näh den vorderen Beutel an die untere Paspel und bügel ihn nach unten. Der hintere Beutel trägt den Besatz aus Oberstoff. Leg ihn dahinter, steppe ihn an die obere Paspel und schließ den Beutel rundum.', masse: ['Beuteltiefe: etwa 16 cm', 'Besatz: 6 cm breit'], kniff: 'Lass den hinteren Beutel bis in die Bundnaht laufen. Dann trägt der Bund das Gewicht und die Tasche beult nicht aus.' },
    ],
  },
  {
    id: 'fluegel', titel: 'Flügeltasche', kurz: 'Schräger Eingriff, der nicht ausleiert',
    andere: 'Bei einer Nahttasche liegt der Eingriff in der Seitennaht. Bei Jeans ist er gerundet, dann schneidest du die Zugabe vor dem Wenden ein.',
    schritte: [
      { titel: 'Eingriff sichern', szene: 'fluegel1', text: 'Der Eingriff läuft schräg von der Taille zur Seitennaht und dehnt sich deshalb leicht. Hefte links ein Nahtband genau auf die Eingriffslinie und halt es ganz leicht ein.', masse: ['An der Taille 4 cm von der Seitennaht', 'An der Seitennaht 18 cm tief'], kniff: 'Eine Webkante vom Futterstoff ist das feinste Nahtband. Sie trägt kaum auf.' },
      { titel: 'Beutel ansetzen', szene: 'fluegel2', text: 'Steppe den Taschenbeutel rechts auf rechts an den Eingriff. Schneide die Zugaben stufig zurück und steppe sie knapp auf den Beutel. Wende die Kante und bügel sie so, dass der Beutel nicht hervorschaut.', masse: ['Zugaben: 7 mm und 4 mm', 'Kante 1 mm nach innen rollen', 'Absteppen nach Wunsch: 6 mm'], kniff: 'Die Stufe gehört so, dass die breitere Zugabe zum Oberstoff liegt. Dann drückt sich nichts durch.' },
      { titel: 'Hüftteil aufsetzen', szene: 'fluegel3', text: 'Der untere Beutel bekommt das Hüftteil aus Oberstoff. Steppe seine versäuberte Innenkante auf. Leg dann den Eingriff auf die Passzeichen und gib 3 mm Luft dazu.', masse: ['Hüftteil: 4 cm unter den Eingriff reichend'], kniff: 'Mit etwas Luft liegt die Tasche auch im Sitzen flach. Zu straff geheftet klafft sie auf.' },
      { titel: 'Beutel schließen', szene: 'fluegel4', text: 'Schließ den Beutel unten rund mit einer Rechts-links-Naht. Hefte ihn dann an Taille und Seitennaht fest. Der Riegel am unteren Ende kommt erst nach der Seitennaht.', masse: ['Erste Naht 4 mm, zweite Naht 6 mm'], kniff: 'Runde Ecken sammeln keine Fusseln und reißen nicht aus.' },
    ],
  },
  {
    id: 'schlitz', titel: 'Reißverschluss mit Untertritt', kurz: 'Der klassische Hosenschlitz',
    andere: 'Hier liegt rechts über links, wie bei Damen klassisch. Für Jeans oder Herrenhosen arbeitest du spiegelverkehrt. Bei einem seitlichen, nahtverdeckten Reißverschluss entfällt der Untertritt.',
    schritte: [
      { titel: 'Teile vorbereiten', szene: 'schlitz1', text: 'Du brauchst einen Schlitzbesatz für die rechte Seite und einen Untertritt für die linke. Den Untertritt nähst du unten zu, wendest ihn und bügelst ihn flach. Versäubere die offenen Kanten.', masse: ['Besatz: 5 cm breit, fixiert', 'Untertritt: 5 cm breit, doppelt', 'Beide 2 cm länger als der Schlitz'], kniff: 'Links und rechts gelten immer von der Trägerin aus gesehen.' },
      { titel: 'Vordere Mitte schließen', szene: 'schlitz2', text: 'Leg die Vorderhosen rechts auf rechts. Steppe vom Schlitzende bis 3 cm vor die Innenbeinnaht und verriegle am Schlitzende gut. Darüber bleibt die Mitte offen.', masse: ['Schlitzlänge: 16 bis 18 cm'], kniff: 'Schlitzende mit einem Faden markieren. An diesem Punkt treffen sich später alle Nähte.' },
      { titel: 'Besatz an die rechte Seite', szene: 'schlitz3', text: 'Steppe den Besatz rechts auf rechts an die rechte vordere Mitte, bis zum Schlitzende. Steppe die Zugaben knapp auf den Besatz. Klapp ihn nach innen und bügel die Kante scharf.', masse: ['Kante 1 mm nach innen rollen'], kniff: 'Bügel nur auf der Kante. So zeichnet sich der Besatz rechts nicht ab.' },
      { titel: 'Reißverschluss links', szene: 'schlitz4', text: 'Bügel die Zugabe der linken Mitte so um, dass sie 5 mm über die Mittellinie hinaussteht. Leg diese Kante dicht neben die Zähnchen, den Untertritt darunter, und steppe alles knappkantig durch.', masse: ['Schieber 1 cm unter der Bundnaht', 'Reißverschlussfuß, Nadel zur Zahnseite'], kniff: 'Die 5 mm sorgen dafür, dass die rechte Kante den Reißverschluss sicher verdeckt.' },
      { titel: 'Reißverschluss an den Besatz', szene: 'schlitz5', text: 'Schließ den Schlitz und steck die rechte Kante genau auf die linke Mitte. Dreh alles um. Näh das freie Band nur auf den Besatz, mit zwei Nähten nebeneinander. Die Hose selbst wird nicht mitgefasst.', masse: ['Zwei Nähte: Bandkante und Bandmitte'], kniff: 'Prüf vor dem Nähen von rechts, ob die Taillenlinien links und rechts auf gleicher Höhe liegen.' },
      { titel: 'Absteppen und Riegel', szene: 'schlitz6', text: 'Klapp den Untertritt weg und zeichne den Steppbogen an. Steppe von oben bis zum Schlitzende. Leg den Untertritt zurück und näh am Bogenende einen Riegel durch alle Lagen.', masse: ['Steppbogen: 3,5 cm breit', 'Riegel: 7 mm lang'], kniff: 'Mit einer Schablone aus Karton wird der Bogen bei jeder Hose gleich.' },
    ],
  },
  {
    id: 'beine', titel: 'Beine schließen', kurz: 'Seitennaht, Innenbein, Bügelfalte',
    andere: 'Bei Jeans nähst du zuerst die Innenbeinnaht als Kappnaht und danach die Seitennaht. Bei Hosen mit Galon wird das Band vor der Innenbeinnaht aufgesetzt.',
    schritte: [
      { titel: 'Seitennaht', szene: 'seitennaht', text: 'Steck Vorder- und Hinterhose rechts auf rechts, zuerst an Knie und Saum, dann an der Hüfte. Steppe die Naht in einem Zug und fass dabei den Taschenbeutel mit.', masse: ['Zugabe 1,5 cm, auseinanderbügeln', 'Danach Riegel am unteren Tascheneingriff'], kniff: 'Beide Beine in derselben Richtung nähen, vom Saum nach oben. So verschiebt sich nichts.' },
      { titel: 'Innenbeinnaht', szene: 'innennaht', text: 'Steck Knie und Saum aufeinander, dann die Schrittspitzen. Zwischen Schritt und Knie dehnst du die Hinterhose leicht auf die Länge der Vorderhose. Steppe mit der Hinterhose nach oben.', masse: ['Auszugleichen: 5 mm auf dem oberen Stück'], kniff: 'Hast du gut dressiert, passt die Länge fast von allein.' },
      { titel: 'Ausbügeln und Bruch', szene: 'ausbuegeln', text: 'Bügel die Nähte über einem runden Holz auseinander. Leg dann Seitennaht auf Innenbeinnaht und bügel den hinteren Bruch bis auf Schritthöhe. Oben läuft er weich aus.', masse: ['Unterhalb des Knies liegen beide Nähte genau aufeinander'], kniff: 'Lass das Bein auf dem Tisch ganz auskühlen, bevor du es bewegst.' },
    ],
  },
  {
    id: 'bund', titel: 'Bund', kurz: 'Zweiteilig, damit er änderbar bleibt',
    andere: 'Für einen Formbund schneidest du den Bund gerundet und doppelt zu und sicherst die Oberkante mit Nahtband. Die Naht in der hinteren Mitte bleibt auch hier sinnvoll.',
    schritte: [
      { titel: 'Gürtelschlaufen', szene: 'bund1', text: 'Näh einen langen Streifen, bügel die Naht in die Mitte und steppe beide Kanten ab. Schneide ihn in Stücke und hefte die Schlaufen an die Taille.', masse: ['Fertig 1 cm breit, 7 cm Zuschnitt', 'Vorn auf dem Bruch, dann vor der Seitennaht', 'Hinten eine genau auf der Mitte'], kniff: 'Die Schlaufe in der hinteren Mitte setzt du erst auf, wenn die Gesäßnaht geschlossen ist.' },
      { titel: 'Bundhälften zuschneiden', szene: 'bund2', text: 'Schneide den Bund in zwei Hälften mit einer Naht in der hinteren Mitte. Rechts endet er an der Schlitzkante, links läuft er bis zum Ende des Untertritts. Bügel Bundeinlage auf.', masse: ['Fertig 4 cm hoch', 'Hintere Mitte: 3 cm Zugabe wie an der Hose'], kniff: 'Mit der Naht hinten kannst du die Hose später in zehn Minuten enger oder weiter machen.' },
      { titel: 'Bund annähen', szene: 'bund3', text: 'Steppe jede Bundhälfte rechts auf rechts an ihre Hosenhälfte. Halt die Hose dabei leicht ein. Bügel die Naht nach oben in den Bund und achte darauf, dass die Schlaufen gerade stehen.', masse: ['Hose je Hälfte etwa 5 mm einhalten'], kniff: 'Das Einhalten gibt Platz für den Bauch. Der Bund liegt glatt an und schneidet nicht ein.' },
      { titel: 'Innenbund und Haken', szene: 'bund4', text: 'Steppe den Innenbund aus Futterstoff an die Oberkante und bügel ihn nach innen. Setz Haken und Steg ein, bevor du die vorderen Enden schließt. Der Haken sitzt rechts, der Steg links auf dem Untertritt.', masse: ['Innenbund rollt 1 mm nach innen', 'Haken 5 mm von der Kante'], kniff: 'Unter Haken und Steg gehört ein kleines Stück feste Einlage. Sonst reißen sie irgendwann aus.' },
      { titel: 'Gesäßnaht schließen', szene: 'gesaessnaht', text: 'Steck ein Bein rechts auf rechts in das andere. Die Innenbeinnähte treffen genau aufeinander. Steppe von der vorderen Naht durch den Schritt bis hoch über den Bund. Dehn den Bogen dabei leicht und näh ihn zweimal.', masse: ['Oben 3 cm Zugabe stehen lassen', 'Im Bogen 1 cm, nicht flach bügeln'], kniff: 'Bügel die Naht nur im oberen, geraden Teil auseinander. Im Bogen bleibt sie stehen, sonst spannt der Schritt.' },
      { titel: 'Innenbund festnähen', szene: 'bund6', text: 'Klapp den Innenbund herunter und hefte ihn. Steppe dann von rechts genau im Nahtschatten der Bundnaht. An der hinteren Mitte nähst du ihn von Hand an, dann bleibt die Reserve zugänglich.', masse: ['Unterkante des Innenbunds versäubert oder eingefasst'], kniff: 'Zieh beim Steppen Bund und Hose leicht auseinander. Danach verschwindet die Naht von selbst.' },
    ],
  },
  {
    id: 'finish', titel: 'Saum und Finish', kurz: 'Was die Hose teuer aussehen lässt',
    andere: 'Marlenehosen brauchen einen schwereren Saum von 5 cm. Schmale Hosen bekommen innen einen kleinen Schlitz oder eine leicht geschweifte Saumkante, damit der Umschlag nicht spannt.',
    schritte: [
      { titel: 'Länge abstecken', szene: 'saum1', text: 'Steck die Länge mit den richtigen Schuhen ab. Vorn berührt der Saum gerade den Schuh, hinten darf er etwas länger sein. Der Saum läuft dann leicht schräg.', masse: ['Hinten 1 bis 1,5 cm länger'], kniff: 'Beide Beine einzeln abstecken. Kaum jemand hat zwei genau gleich lange Beine.' },
      { titel: 'Saum von Hand', szene: 'saum2', text: 'Versäubere die Saumkante, bügel den Umschlag und hefte ihn. Näh ihn mit losen Hexenstichen verdeckt an. Greif vom Oberstoff immer nur einen einzigen Faden.', masse: ['Umschlag 4 cm', 'Stichabstand etwa 7 mm'], kniff: 'Ein Stoßband hinten schützt die Kante vor dem Schuh. Es schaut 1 mm heraus.' },
      { titel: 'Riegel und letzte Stiche', szene: 'riegel', text: 'Näh kleine Riegel an beide Enden der Flügeltaschen. Befestige die Schlaufen oben am Bund. Zieh dann alle Heftfäden, zuletzt die in den Paspeltaschen.', masse: ['Riegel: 5 bis 7 mm, dichter Zickzack oder von Hand'], kniff: 'Ein Tropfen Wasser und etwas Dampf lösen Kreidereste und Fadenabdrücke.' },
      { titel: 'Endbügeln', szene: 'endbuegeln', text: 'Bügel zuerst Bund und Hüfte über dem Kissen. Leg dann jedes Bein Naht auf Naht. Setz die vordere Falte bis zum Abnäher, die hintere bis zum Schritt. Lass die Hose hängend auskühlen.', masse: ['Immer mit Bügeltuch', 'Dampf, Druck, dann kalt werden lassen'], kniff: 'Die Form bleibt erst, wenn der Stoff kalt ist. Eine Stunde Geduld lohnt sich.' },
    ],
  },
];
const SCHLUSS = 'Fertig. Deine Hose sitzt, und jede Naht darin ist von dir.';
