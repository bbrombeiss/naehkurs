// Gruß und Stoffe. Die Texte des Hosenkurses stehen in kurs-hose.js.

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
  denim: { name: 'Jeansblau', ober: '#2E4A73', links: '#A7B7CC', faden: '#E8A13C' },
  // Waschungen, nur für die Jeans. wasch: wie stark Oberschenkel und Knie aufgehellt sind
  roh: { name: 'Roher Denim', ober: '#1D2B47', links: '#8E9DB5', faden: '#D9902F', jeans: true },
  stein: { name: 'Mittelblau gewaschen', ober: '#4F7199', links: '#BCC9D8', faden: '#DDA048', jeans: true, wasch: 0.7 },
  hell: { name: 'Hellblau gewaschen', ober: '#7D98B2', links: '#D5DFE8', faden: '#C47F2C', jeans: true, wasch: 0.8 },
  schwarz: { name: 'Schwarz', ober: '#24272C', links: '#8C9199', faden: '#9BA1AA', jeans: true },
  ecru: { name: 'Ecru', ober: '#DCD3C0', links: '#F1EBDC', faden: '#B08048', jeans: true },
  graphit: { name: 'Graphit', ober: '#3D4147', links: '#A0A5AC', faden: '#F3C78F' },
};
