// Course content for LIS (Lingua dei Segni Italiana).
//
// IMPORTANT: the sign descriptions are starter content written to make the app
// usable. Regional variants exist in LIS: have every sign checked by a Deaf LIS
// teacher before publishing, and add real videos through `videoUrl`.

export type Loc =
  | 'neutro'
  | 'fronte'
  | 'tempia'
  | 'occhi'
  | 'naso'
  | 'bocca'
  | 'mento'
  | 'guancia'
  | 'orecchio'
  | 'collo'
  | 'petto'
  | 'spalla'
  | 'lato'
  | 'avanti';

export type Move =
  | 'fermo'
  | 'avanti'
  | 'su'
  | 'giu'
  | 'lato'
  | 'oscilla'
  | 'cerchio'
  | 'tocco'
  | 'apri'
  | 'chiudi'
  | 'arco'
  | 'j'
  | 'z';

export type Category =
  | 'Alfabeto'
  | 'Saluti'
  | 'Numeri'
  | 'Persone'
  | 'Emozioni'
  | 'Domande'
  | 'Cibo'
  | 'Casa e luoghi';

export interface Sign {
  id: string;
  word: string;
  category: Category;
  hand: string; // key into HANDS
  twoHands?: boolean;
  hand2?: string; // shape of the other hand, defaults to `hand`
  location: Loc;
  movement: Move;
  description: string;
  tip?: string;
  videoUrl?: string;
}

const L = (
  letter: string,
  description: string,
  movement: Move = 'fermo',
  tip?: string,
): Sign => ({
  id: `L_${letter}`,
  word: letter,
  category: 'Alfabeto',
  hand: letter,
  location: 'neutro',
  movement,
  description,
  tip,
});

export const SIGNS: Sign[] = [
  // ---------------- Alfabeto (dattilologia) ----------------
  L('A', 'Pugno chiuso, il pollice è appoggiato lungo il lato dell’indice.'),
  L('B', 'Le quattro dita tese e unite verso l’alto, il pollice piegato sul palmo.'),
  L('C', 'La mano si curva formando una “C”, come per afferrare un bicchiere.'),
  L('D', 'Indice teso verso l’alto; medio, anulare e mignolo si curvano e toccano il pollice.'),
  L('E', 'Le dita si piegano ad artiglio sopra il pollice, ripiegato sul palmo.'),
  L('F', 'Pollice e indice si toccano formando un cerchio; le altre tre dita sono tese e aperte.'),
  L('G', 'Indice teso in orizzontale, il pollice parallelo; le altre dita chiuse.'),
  L('H', 'Indice e medio tesi e uniti in orizzontale; le altre dita chiuse.'),
  L('I', 'Pugno chiuso con il solo mignolo teso verso l’alto.'),
  L('J', 'Configurazione della “I”: con il mignolo si traccia nell’aria una “J”.', 'j'),
  L('K', 'Indice teso verso l’alto, medio in diagonale in avanti, pollice tra le due dita.'),
  L('L', 'Indice teso verso l’alto e pollice in orizzontale: formano una “L”.'),
  L('M', 'Indice, medio e anulare tesi e rivolti verso il basso.'),
  L('N', 'Indice e medio tesi e rivolti verso il basso.'),
  L('O', 'Tutte le dita si curvano e toccano il pollice, formando una “O”.'),
  L('P', 'Come la “K”, ma con la mano rivolta verso il basso.'),
  L('Q', 'Indice e pollice tesi rivolti verso il basso, le altre dita chiuse.'),
  L('R', 'Indice e medio tesi verso l’alto e incrociati.'),
  L('S', 'Pugno chiuso con il pollice davanti alle dita.'),
  L('T', 'Pugno chiuso con la punta del pollice che spunta tra indice e medio.'),
  L('U', 'Indice e medio tesi e uniti verso l’alto.'),
  L('V', 'Indice e medio tesi e divaricati verso l’alto, a forma di “V”.'),
  L('W', 'Indice, medio e anulare tesi e divaricati.'),
  L('X', 'Indice piegato a uncino, le altre dita chiuse.'),
  L('Y', 'Pollice e mignolo tesi, le altre dita chiuse.'),
  L('Z', 'Con l’indice teso si traccia nell’aria una “Z”.', 'z'),

  // ---------------- Saluti ----------------
  {
    id: 'ciao', word: 'Ciao', category: 'Saluti', hand: 'open', location: 'tempia', movement: 'oscilla',
    description: 'Mano aperta all’altezza della testa, palmo in avanti: oscilla a destra e a sinistra.',
    tip: 'Accompagna il segno con un sorriso: l’espressione del viso fa parte della LIS!',
  },
  {
    id: 'grazie', word: 'Grazie', category: 'Saluti', hand: 'flat', location: 'bocca', movement: 'avanti',
    description: 'Mano piatta, la punta delle dita parte vicino alla bocca e si allontana in avanti verso la persona.',
  },
  {
    id: 'prego', word: 'Prego', category: 'Saluti', hand: 'flatSide', location: 'petto', movement: 'avanti',
    description: 'Mano piatta con il palmo verso l’alto: si sposta dal petto verso l’interlocutore.',
  },
  {
    id: 'si', word: 'Sì', category: 'Saluti', hand: 'fist', location: 'neutro', movement: 'giu',
    description: 'Pugno chiuso davanti a te: si piega su e giù, come una testa che annuisce.',
  },
  {
    id: 'no', word: 'No', category: 'Saluti', hand: 'point', location: 'neutro', movement: 'oscilla',
    description: 'Indice teso verso l’alto che oscilla a destra e a sinistra.',
  },
  {
    id: 'scusa', word: 'Scusa', category: 'Saluti', hand: 'flat', location: 'petto', movement: 'cerchio',
    description: 'Mano piatta sul petto che compie piccoli cerchi, con espressione dispiaciuta.',
  },
  {
    id: 'buongiorno', word: 'Buongiorno', category: 'Saluti', hand: 'flat', location: 'mento', movement: 'arco',
    description: '“Buono” + “giorno”: la mano parte dal mento e si apre in avanti verso l’alto con un arco.',
  },
  {
    id: 'buonanotte', word: 'Buonanotte', category: 'Saluti', hand: 'flat', twoHands: true, location: 'guancia', movement: 'fermo',
    description: 'Le mani unite palmo contro palmo si appoggiano alla guancia, come un cuscino, con occhi socchiusi.',
  },
  {
    id: 'piacere', word: 'Piacere', category: 'Saluti', hand: 'flat', twoHands: true, location: 'neutro', movement: 'tocco',
    description: 'Le due mani si stringono davanti al corpo, come in una stretta di mano.',
  },

  // ---------------- Numeri ----------------
  { id: 'n1', word: '1', category: 'Numeri', hand: 'point', location: 'neutro', movement: 'fermo', description: 'Indice teso verso l’alto, le altre dita chiuse.' },
  { id: 'n2', word: '2', category: 'Numeri', hand: 'two', location: 'neutro', movement: 'fermo', description: 'Indice e medio tesi e divaricati.' },
  { id: 'n3', word: '3', category: 'Numeri', hand: 'three', location: 'neutro', movement: 'fermo', description: 'Pollice, indice e medio tesi.', tip: 'In LIS il 3 si fa con il pollice, come quando contiamo in Italia.' },
  { id: 'n4', word: '4', category: 'Numeri', hand: 'four', location: 'neutro', movement: 'fermo', description: 'Quattro dita tese, il pollice piegato sul palmo.' },
  { id: 'n5', word: '5', category: 'Numeri', hand: 'open', location: 'neutro', movement: 'fermo', description: 'Mano aperta con tutte e cinque le dita tese.' },
  { id: 'n0', word: '0', category: 'Numeri', hand: 'O', location: 'neutro', movement: 'fermo', description: 'Le dita e il pollice formano un cerchio, come la lettera “O”.' },

  // ---------------- Persone ----------------
  { id: 'io', word: 'Io', category: 'Persone', hand: 'point', location: 'petto', movement: 'tocco', description: 'L’indice indica e tocca il proprio petto.' },
  { id: 'tu', word: 'Tu', category: 'Persone', hand: 'pointSide', location: 'avanti', movement: 'avanti', description: 'L’indice indica la persona davanti a te.' },
  { id: 'lui', word: 'Lui / Lei', category: 'Persone', hand: 'pointSide', location: 'lato', movement: 'lato', description: 'L’indice indica una persona (o un punto) di lato.', tip: 'In LIS i pronomi si fanno indicando: non serve distinguere maschile e femminile.' },
  { id: 'noi', word: 'Noi', category: 'Persone', hand: 'point', location: 'petto', movement: 'arco', description: 'L’indice traccia un semicerchio davanti al petto, includendo te e gli altri.' },
  { id: 'amico', word: 'Amico', category: 'Persone', hand: 'X', twoHands: true, location: 'neutro', movement: 'tocco', description: 'I due indici piegati a uncino si agganciano tra loro.' },
  { id: 'nome', word: 'Nome', category: 'Persone', hand: 'U', twoHands: true, location: 'neutro', movement: 'tocco', description: 'Indice e medio uniti di una mano battono due volte su quelli dell’altra mano.' },
  { id: 'sordo', word: 'Sordo', category: 'Persone', hand: 'point', location: 'orecchio', movement: 'tocco', description: 'L’indice tocca l’orecchio e poi la bocca.' },

  // ---------------- Emozioni ----------------
  { id: 'felice', word: 'Felice', category: 'Emozioni', hand: 'open', twoHands: true, location: 'petto', movement: 'su', description: 'Le mani aperte sul petto salgono verso l’alto più volte, con un grande sorriso.' },
  { id: 'triste', word: 'Triste', category: 'Emozioni', hand: 'open', location: 'occhi', movement: 'giu', description: 'La mano aperta scende davanti al viso, con espressione triste.' },
  { id: 'arrabbiato', word: 'Arrabbiato', category: 'Emozioni', hand: 'claw', location: 'petto', movement: 'su', description: 'Mano ad artiglio che sale con forza dal petto, sopracciglia aggrottate.' },
  { id: 'stanco', word: 'Stanco', category: 'Emozioni', hand: 'flat', twoHands: true, location: 'spalla', movement: 'giu', description: 'Le mani piatte sulle spalle cadono verso il basso, con le spalle che si abbassano.' },
  { id: 'amore', word: 'Amore', category: 'Emozioni', hand: 'fist', twoHands: true, location: 'petto', movement: 'fermo', description: 'Le braccia si incrociano sul petto, come in un abbraccio.' },
  { id: 'paura', word: 'Paura', category: 'Emozioni', hand: 'open', twoHands: true, location: 'petto', movement: 'tocco', description: 'Le mani aperte si portano di scatto al petto, con espressione spaventata.' },

  // ---------------- Domande ----------------
  { id: 'cosa', word: 'Cosa?', category: 'Domande', hand: 'bunch', location: 'neutro', movement: 'oscilla', description: 'Mano a borsa (dita unite verso l’alto) che oscilla avanti e indietro, sopracciglia aggrottate.', tip: 'Il gesto “a borsa” è molto italiano e in LIS diventa un vero segno!' },
  { id: 'chi', word: 'Chi?', category: 'Domande', hand: 'point', location: 'bocca', movement: 'cerchio', description: 'L’indice compie piccoli cerchi davanti alla bocca.' },
  { id: 'dove', word: 'Dove?', category: 'Domande', hand: 'open', twoHands: true, location: 'neutro', movement: 'lato', description: 'Le mani aperte con il palmo in su si muovono di lato, con sguardo interrogativo.' },
  { id: 'quando', word: 'Quando?', category: 'Domande', hand: 'open', location: 'guancia', movement: 'oscilla', description: 'Le dita della mano aperta tamburellano sulla guancia.' },
  { id: 'perche', word: 'Perché?', category: 'Domande', hand: 'point', location: 'fronte', movement: 'avanti', description: 'L’indice parte dalla fronte e si allontana in avanti.' },
  { id: 'come', word: 'Come?', category: 'Domande', hand: 'open', twoHands: true, location: 'neutro', movement: 'oscilla', description: 'Le mani con le dita aperte ruotano avanti e indietro, con espressione interrogativa.' },

  // ---------------- Cibo ----------------
  { id: 'mangiare', word: 'Mangiare', category: 'Cibo', hand: 'bunch', location: 'bocca', movement: 'tocco', description: 'La mano a borsa si porta alla bocca più volte.' },
  { id: 'bere', word: 'Bere', category: 'Cibo', hand: 'C', location: 'bocca', movement: 'su', description: 'La mano a “C”, come se tenesse un bicchiere, si avvicina alla bocca e si inclina.' },
  { id: 'acqua', word: 'Acqua', category: 'Cibo', hand: 'flat', location: 'mento', movement: 'tocco', description: 'Il lato della mano piatta tocca due volte il mento.' },
  { id: 'pane', word: 'Pane', category: 'Cibo', hand: 'flatSide', twoHands: true, location: 'neutro', movement: 'lato', description: 'Una mano fa il gesto di tagliare il pane sull’altra.' },
  { id: 'buono', word: 'Buono', category: 'Cibo', hand: 'point', location: 'guancia', movement: 'cerchio', description: 'L’indice ruota premendo sulla guancia (come il gesto italiano di “buono”).' },
  { id: 'caffe', word: 'Caffè', category: 'Cibo', hand: 'fist', twoHands: true, location: 'neutro', movement: 'cerchio', description: 'Un pugno ruota sopra l’altro, come per macinare il caffè.' },

  // ---------------- Casa e luoghi ----------------
  { id: 'casa', word: 'Casa', category: 'Casa e luoghi', hand: 'flat', twoHands: true, location: 'neutro', movement: 'giu', description: 'Le punte delle mani piatte si toccano formando un tetto, poi scendono ai lati come pareti.' },
  { id: 'scuola', word: 'Scuola', category: 'Casa e luoghi', hand: 'flat', twoHands: true, location: 'neutro', movement: 'tocco', description: 'La mano piatta batte due volte sul palmo dell’altra.' },
  { id: 'lavoro', word: 'Lavoro', category: 'Casa e luoghi', hand: 'fist', twoHands: true, location: 'neutro', movement: 'tocco', description: 'Un pugno batte più volte sopra l’altro.' },
  { id: 'citta', word: 'Città', category: 'Casa e luoghi', hand: 'flat', twoHands: true, location: 'neutro', movement: 'lato', description: 'Il segno di “casa” ripetuto spostandosi di lato, come tante case.' },
];

export const SIGN_BY_ID: Record<string, Sign> = Object.fromEntries(SIGNS.map((s) => [s.id, s]));

export type LessonKind = 'lesson' | 'spell' | 'review' | 'chest';

export interface LessonDef {
  id: string;
  title: string;
  kind: LessonKind;
  signs: string[]; // ids of signs introduced/practised
  words?: string[]; // words to fingerspell (kind === 'spell')
}

export interface UnitDef {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  lessons: LessonDef[];
}

const letters = (s: string) => s.split('').map((c) => `L_${c}`);

export const UNITS: UnitDef[] = [
  {
    id: 'u1', title: 'Unità 1', subtitle: 'Le prime lettere: A–I', emoji: '🔤',
    lessons: [
      { id: 'u1l1', title: 'A, B, C', kind: 'lesson', signs: letters('ABC') },
      { id: 'u1l2', title: 'D, E, F', kind: 'lesson', signs: letters('DEF') },
      { id: 'u1c', title: 'Forziere', kind: 'chest', signs: [] },
      { id: 'u1l3', title: 'G, H, I', kind: 'lesson', signs: letters('GHI') },
      { id: 'u1r', title: 'Ripasso A–I', kind: 'review', signs: letters('ABCDEFGHI') },
    ],
  },
  {
    id: 'u2', title: 'Unità 2', subtitle: 'Alfabeto: J–R', emoji: '✋',
    lessons: [
      { id: 'u2l1', title: 'J, K, L', kind: 'lesson', signs: letters('JKL') },
      { id: 'u2l2', title: 'M, N, O', kind: 'lesson', signs: letters('MNO') },
      { id: 'u2c', title: 'Forziere', kind: 'chest', signs: [] },
      { id: 'u2l3', title: 'P, Q, R', kind: 'lesson', signs: letters('PQR') },
      { id: 'u2r', title: 'Ripasso J–R', kind: 'review', signs: letters('JKLMNOPQR') },
    ],
  },
  {
    id: 'u3', title: 'Unità 3', subtitle: 'Alfabeto: S–Z e dattilologia', emoji: '🤟',
    lessons: [
      { id: 'u3l1', title: 'S, T, U', kind: 'lesson', signs: letters('STU') },
      { id: 'u3l2', title: 'V, W, X', kind: 'lesson', signs: letters('VWX') },
      { id: 'u3l3', title: 'Y, Z', kind: 'lesson', signs: letters('YZ') },
      { id: 'u3c', title: 'Forziere', kind: 'chest', signs: [] },
      { id: 'u3s1', title: 'Compita parole', kind: 'spell', signs: [], words: ['CIAO', 'SOLE', 'MARE', 'CASA', 'LUNA', 'GATTO', 'ROMA', 'PIZZA'] },
      { id: 'u3s2', title: 'Compita nomi', kind: 'spell', signs: [], words: ['ANNA', 'LUCA', 'SARA', 'MARCO', 'GIULIA', 'PAOLO', 'ELENA', 'DAVIDE'] },
    ],
  },
  {
    id: 'u4', title: 'Unità 4', subtitle: 'Saluti e cortesia', emoji: '👋',
    lessons: [
      { id: 'u4l1', title: 'Ciao e grazie', kind: 'lesson', signs: ['ciao', 'grazie', 'prego'] },
      { id: 'u4l2', title: 'Sì e no', kind: 'lesson', signs: ['si', 'no', 'scusa'] },
      { id: 'u4c', title: 'Forziere', kind: 'chest', signs: [] },
      { id: 'u4l3', title: 'Buongiorno!', kind: 'lesson', signs: ['buongiorno', 'buonanotte', 'piacere'] },
      { id: 'u4r', title: 'Ripasso saluti', kind: 'review', signs: ['ciao', 'grazie', 'prego', 'si', 'no', 'scusa', 'buongiorno', 'buonanotte', 'piacere'] },
    ],
  },
  {
    id: 'u5', title: 'Unità 5', subtitle: 'Contare da 0 a 5', emoji: '🔢',
    lessons: [
      { id: 'u5l1', title: '1, 2, 3', kind: 'lesson', signs: ['n1', 'n2', 'n3'] },
      { id: 'u5l2', title: '0, 4, 5', kind: 'lesson', signs: ['n0', 'n4', 'n5'] },
      { id: 'u5r', title: 'Ripasso numeri', kind: 'review', signs: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'] },
    ],
  },
  {
    id: 'u6', title: 'Unità 6', subtitle: 'Io, tu e gli altri', emoji: '🧑‍🤝‍🧑',
    lessons: [
      { id: 'u6l1', title: 'Pronomi', kind: 'lesson', signs: ['io', 'tu', 'lui', 'noi'] },
      { id: 'u6c', title: 'Forziere', kind: 'chest', signs: [] },
      { id: 'u6l2', title: 'Presentarsi', kind: 'lesson', signs: ['amico', 'nome', 'sordo'] },
      { id: 'u6r', title: 'Ripasso persone', kind: 'review', signs: ['io', 'tu', 'lui', 'noi', 'amico', 'nome', 'sordo', 'piacere'] },
    ],
  },
  {
    id: 'u7', title: 'Unità 7', subtitle: 'Emozioni', emoji: '😊',
    lessons: [
      { id: 'u7l1', title: 'Come ti senti?', kind: 'lesson', signs: ['felice', 'triste', 'arrabbiato'] },
      { id: 'u7l2', title: 'Sentimenti', kind: 'lesson', signs: ['stanco', 'amore', 'paura'] },
      { id: 'u7r', title: 'Ripasso emozioni', kind: 'review', signs: ['felice', 'triste', 'arrabbiato', 'stanco', 'amore', 'paura'] },
    ],
  },
  {
    id: 'u8', title: 'Unità 8', subtitle: 'Fare domande', emoji: '❓',
    lessons: [
      { id: 'u8l1', title: 'Cosa? Chi?', kind: 'lesson', signs: ['cosa', 'chi', 'dove'] },
      { id: 'u8c', title: 'Forziere', kind: 'chest', signs: [] },
      { id: 'u8l2', title: 'Quando? Perché?', kind: 'lesson', signs: ['quando', 'perche', 'come'] },
      { id: 'u8r', title: 'Ripasso domande', kind: 'review', signs: ['cosa', 'chi', 'dove', 'quando', 'perche', 'come'] },
    ],
  },
  {
    id: 'u9', title: 'Unità 9', subtitle: 'Cibo, casa e luoghi', emoji: '🍝',
    lessons: [
      { id: 'u9l1', title: 'A tavola', kind: 'lesson', signs: ['mangiare', 'bere', 'acqua'] },
      { id: 'u9l2', title: 'Che buono!', kind: 'lesson', signs: ['pane', 'buono', 'caffe'] },
      { id: 'u9c', title: 'Forziere', kind: 'chest', signs: [] },
      { id: 'u9l3', title: 'Luoghi', kind: 'lesson', signs: ['casa', 'scuola', 'lavoro', 'citta'] },
      { id: 'u9r', title: 'Ripasso finale', kind: 'review', signs: ['mangiare', 'bere', 'acqua', 'pane', 'buono', 'caffe', 'casa', 'scuola', 'lavoro', 'citta'] },
    ],
  },
];

export const ALL_LESSONS: LessonDef[] = UNITS.flatMap((u) => u.lessons);
export const LESSON_BY_ID: Record<string, LessonDef> = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l]));

export function unitOfLesson(lessonId: string): UnitDef | undefined {
  return UNITS.find((u) => u.lessons.some((l) => l.id === lessonId));
}

export const CATEGORIES: Category[] = ['Alfabeto', 'Saluti', 'Numeri', 'Persone', 'Emozioni', 'Domande', 'Cibo', 'Casa e luoghi'];
