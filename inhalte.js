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
  graphit: { name: 'Graphit', ober: '#3D4147', links: '#A0A5AC', faden: '#F3C78F' },
};
