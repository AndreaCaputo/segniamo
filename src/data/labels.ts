import type { Loc, Move } from './course';

export const LOC_LABEL: Record<Loc, string> = {
  neutro: 'Davanti al corpo',
  fronte: 'Fronte',
  tempia: 'Tempia',
  occhi: 'Occhi',
  naso: 'Naso',
  bocca: 'Bocca',
  mento: 'Mento',
  guancia: 'Guancia',
  orecchio: 'Orecchio',
  collo: 'Collo',
  petto: 'Petto',
  spalla: 'Spalle',
  lato: 'Di lato',
  avanti: 'Verso l’altro',
};

export const MOVE_LABEL: Record<Move, string> = {
  fermo: 'Fermo',
  avanti: 'In avanti',
  su: 'Verso l’alto',
  giu: 'Verso il basso',
  lato: 'Laterale',
  oscilla: 'Oscillante',
  cerchio: 'Circolare',
  tocco: 'Tocco ripetuto',
  apri: 'Si apre',
  chiudi: 'Si chiude',
  arco: 'Ad arco',
  j: 'Traccia una J',
  z: 'Traccia una Z',
};

export const MOVE_ICON: Record<Move, string> = {
  fermo: '•',
  avanti: '↗',
  su: '↑',
  giu: '↓',
  lato: '→',
  oscilla: '↔',
  cerchio: '⟳',
  tocco: '✣',
  apri: '✺',
  chiudi: '✹',
  arco: '⤴',
  j: 'J',
  z: 'Z',
};
