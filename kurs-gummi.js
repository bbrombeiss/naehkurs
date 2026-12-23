// Hose mit Gummibund: kein Schlitz, keine Abnäher, eigener Bund mit durchgestepptem Gummi.
KURSE.gummi = {
  titel: 'Hose mit Gummibund',
  einstieg: 'Sechs kurze Lektionen für eine bequeme Hose ohne Reißverschluss, aber mit richtigen Taschen und sauber gestepptem Bund. Schön aus Viskose, Leinen oder weicher Wolle.',
  schluss: 'Fertig! Bequem wie eine Schlafanzughose, aber gearbeitet wie eine gute Stoffhose.',
  lektionen: [
    { id: 'schnitt', titel: 'Maß und Schnitt', kurz: 'Grundschnitt ohne Abnäher',
      andere: 'Für eine glattere Vorderseite bleibt der Bund vorn ohne Gummi. Dann behältst du vorn die Abnäher und gibst die Weite nur hinten zu.',
      schritte: [
        WIE(1, 1),
        { titel: 'Grundschnitt umwandeln', szene: 'gummiGrund', text: 'Die Hose muss oben so weit sein, dass du sie über die Hüfte ziehen kannst. Deshalb führst du die Seitennähte von der Hüfte an gerade nach oben und stellst auch die Mitte senkrecht. Abnäher und Schlitz fallen weg.', masse: ['Obere Weite: mindestens Hüftumfang + 2 cm', 'Hintere Mitte bleibt an der Taille höher', 'Beine und Schritt bleiben gleich'], kniff: 'Miss die obere Weite einmal am fertigen Schnitt nach. Ist sie zu knapp, reißt beim Anziehen die Naht am Bund.' },
        { titel: 'Bund und Gummi berechnen', szene: 'gummiBund', text: 'Der Bund wird so lang wie die obere Weite der Hose und doppelt so hoch wie das Gummi, dazu kommt etwas Luft. Das Gummi selbst schneidest du kürzer als deine Taille. Probier es einmal um den Bauch, bevor du es endgültig abschneidest.', masse: ['Gummi 4 cm breit: Bund 11 cm hoch, mit je 1 cm Zugabe', 'Gummi: Taille × 0,9, dazu 2 cm zum Überlappen', 'Fertiger Bund: 4,5 cm'], kniff: 'Absteppen macht jedes Gummi etwas weiter. Darum nähst du vorher ein Probestück. Zwanzig Zentimeter Gummi reichen dafür. Danach misst du nach, wie viel es ausmacht.' },
      ] },
    { id: 'zuschnitt', titel: 'Zuschnitt', kurz: 'Wenige Teile, weicher Stoff',
      andere: 'Rutschige Viskose schneidest du einlagig zu oder legst Seidenpapier darunter. Dann bleibt der Fadenlauf gerade.',
      schritte: [
        WIE(3, 1),
        { titel: 'Zuschneiden und versäubern', szene: 'auflegen', text: 'Alle Teile liegen im Fadenlauf, der Hosenbruch genau parallel zur Webkante. Den Bund schneidest du in zwei gleichen Streifen zu. Danach versäuberst du die langen Kanten der Beine, nur die Taille bleibt noch offen.', masse: ['Seiten- und Innenbeinnaht: 1,5 cm', 'Mitte vorn und hinten 1 cm, Taille 1 cm, Saum 4 cm', 'Markier vorn und hinten mit unterschiedlichen Knipsen'], kniff: 'Ohne Schlitz und Abnäher sehen Vorderhose und Hinterhose fast gleich aus. Ein Stück Klebeband auf der linken Seite erspart dir das Rätseln.' },
      ] },
    LEKTION(6, { andere: 'Am einfachsten ist eine Nahttasche in der Seitennaht. Bei sehr dünnen Stoffen trägt sie auch weniger auf.' }),
    { id: 'beine', titel: 'Beine schließen', kurz: 'Seite, Innenbein, Gesäßnaht',
      andere: 'Für ein schmales Bein mit Gummizug am Knöchel nähst du unten einen Tunnel statt des Saums.',
      schritte: [
        WIE(8, 1), WIE(8, 2),
        { titel: 'Gesäßnaht', szene: 'gesaessnaht', text: 'Ein Bein steckst du rechts auf rechts in das andere, die Innenbeinnähte treffen genau aufeinander. Dann nähst du in einem Zug von der vorderen Taille durch den Schritt bis zur hinteren Taille. Eine zweite Naht im Bogen macht sie haltbar.', masse: ['Zugabe 1 cm', 'Zweite Naht genau auf der ersten', 'Im Bogen nicht auseinanderbügeln'], kniff: 'Zieh die Naht im Bogen nach dem Nähen einmal kräftig auseinander. Knackt es, war der Stich zu lang.' },
      ] },
    { id: 'bund', titel: 'Gummibund', kurz: 'Einziehen, verteilen, durchsteppen',
      andere: 'Mit einem Kordelzug nähst du vor dem Annähen zwei Knopflöcher in die vordere Bundhälfte. Darunter gehört ein kleines Stück Einlage.',
      schritte: [
        { titel: 'Bund zum Ring nähen', szene: 'gummiRing', text: 'Die beiden Bundstreifen nähst du an den kurzen Seiten zum Ring. In einer Naht lässt du auf der Innenseite ein Stück offen, dort kommt später das Gummi hinein. Dann bügelst du den Ring der Länge nach zur Hälfte.', masse: ['Öffnung: 4,5 cm, auf der inneren Hälfte', 'Nähte auseinanderbügeln'], kniff: 'Klebst du die Zugaben an der Öffnung mit etwas Einlage fest, bleibt die Sicherheitsnadel später nicht hängen.' },
        { titel: 'Bund annähen', szene: 'gummiAnnaehen', text: 'Den Bund steckst du rechts auf rechts an die Hose, Naht auf Seitennaht, Mitte auf Mitte. Bund und Hose sind genau gleich weit, hier wird nichts eingehalten. Alle Lagen nähst du zusammen, versäuberst sie und klappst den Bund hoch.', masse: ['Zugabe 1 cm', 'Die Öffnung liegt innen', 'Zugaben zur Hose hin bügeln'], kniff: 'Die Öffnung kommt am besten an die linke Seitennaht. Dort stört sie am wenigsten, und du findest sie leicht wieder.' },
        { titel: 'Gummi einziehen', szene: 'gummiEinziehen', text: 'Mit einer Sicherheitsnadel ziehst du das Gummi einmal ganz durch den Bund. Das andere Ende steckst du vorher fest, damit es nicht mitrutscht. Dann legst du beide Enden übereinander, nähst sie flach zusammen und schließt die Öffnung.', masse: ['2 cm überlappen, als Kästchen mit Kreuz nähen', 'Vorher anprobieren und die Weite prüfen'], kniff: 'Zieh das Gummi vor dem Zusammennähen durch die Finger und such nach Drehungen. Hinterher ist es zu spät.' },
        { titel: 'Gedehnt absteppen', szene: 'gummiSteppen', text: 'Zuerst verteilst du die Weite gleichmäßig und steckst an den Vierteln fest. Dann steppst du in mehreren Reihen durch alle Lagen und dehnst den Bund dabei so weit, dass der Stoff glatt liegt. Beim Loslassen zieht er sich in feine, gleichmäßige Falten.', masse: ['Drei Reihen, je 1,1 cm Abstand', 'Stichlänge 3,5 bis 4 mm', 'Vor und hinter dem Fuß ziehen, nie am Fuß'], kniff: 'Nach dem Steppen hältst du viel Dampf über den Bund, ohne ihn zu berühren. Das Gummi springt dann fast auf seine alte Länge zurück.' },
      ] },
    { id: 'finish', titel: 'Saum und Finish', kurz: 'Länge, Handsaum, Bügeln',
      andere: 'Bei Leinen passt auch ein breiter, gesteppter Saum. Dann schlägst du die Kante einfach zweimal ein.',
      schritte: [WIE(10, 1), WIE(10, 2),
        { titel: 'Endbügeln', szene: 'endbuegeln', text: 'Zum Schluss bügelst du die Beine Naht auf Naht. Eine Bügelfalte ist hier Geschmackssache, macht die bequeme Hose aber gleich viel eleganter. Der Bund bekommt nur Dampf und keinen Druck, sonst werden die feinen Falten platt.', masse: ['Bügeltuch bei Wolle und dunkler Viskose', 'Gummi nie heiß pressen', 'Falte vorn nur bis auf Schritthöhe'], kniff: 'Häng die Hose am Saum auf, nicht am Bund. So bleibt das Gummi länger straff.' }] },
  ],
  hilfe: [['Das Gummi dreht sich im Bund', 5, 4], ['Der Bund ist nach dem Steppen zu weit', 1, 3], ['Die Falten sind ungleich verteilt', 5, 4], ['Die Hose geht nicht über die Hüfte', 1, 2], ['Die Flügeltasche klafft auf', 3, 3]],
  stoff: (R) => `Oberstoff, 1,50 m breit: <strong>${(Math.ceil((SZENEN._.auflage(R).F + 30) / 10) / 10).toFixed(2).replace('.', ',')} m</strong> für deine Maße. Am schönsten sind weich fallende Stoffe wie Viskose, Tencel, Leinenmix oder leichte Wolle.`,
  material: ['Weiches Bundgummi, 4 cm breit, etwa 1 m', 'Taschenfutter, 40 cm', 'Nahtband für die Tascheneingriffe', 'Große Sicherheitsnadel', 'Nähgarn, Heftgarn', 'Bügeltuch und Bügelkissen'],
  quellen: [
    ['Eigener Bund mit Gummi', 'Abnäher weglassen, gedehnt absteppen mit langem Stich: Chalk and Notch.', 'https://www.chalkandnotch.com/blogs/news/elastic-waist-cuffed-crew-trousers-tutorial'],
    ['Probestück', 'Mindestens 20 cm, weil sich Gummi beim Steppen weitet: smartPATTERN.', 'https://smartpattern.de/en/?p=31430'],
    KURSE.hose.quellen[0],
  ],
};
