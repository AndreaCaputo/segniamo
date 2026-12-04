// Schematic description of a handshape, used to draw the hand in SVG.
// Fingers are listed as [index, middle, ring, pinky].

export type FingerState = 'up' | 'spread' | 'bent' | 'curl' | 'diag';
export type ThumbState =
  | 'side' // along the side of the index (A)
  | 'out' // open, diagonal (5, Y)
  | 'L' // horizontal (L, G)
  | 'up' // thumb up over a fist
  | 'across' // folded across the palm (B, 4)
  | 'over' // over the folded fingers (S, U, V)
  | 'between' // tip between index and middle (T, K)
  | 'touch'; // tip touches fingertips forming a ring (D, F)

export interface HandShape {
  fingers?: [FingerState, FingerState, FingerState, FingerState];
  thumb?: ThumbState;
  special?: 'C' | 'O' | 'bunch';
  /** ring formed by thumb + finger, position in hand coordinates */
  ring?: { x: number; y: number };
  cross?: boolean;
  rotate?: number;
}

const curl4: [FingerState, FingerState, FingerState, FingerState] = ['curl', 'curl', 'curl', 'curl'];

export const HANDS: Record<string, HandShape> = {
  A: { fingers: curl4, thumb: 'side' },
  B: { fingers: ['up', 'up', 'up', 'up'], thumb: 'across' },
  C: { special: 'C' },
  D: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'touch', ring: { x: 62, y: 66 } },
  E: { fingers: ['bent', 'bent', 'bent', 'bent'], thumb: 'across' },
  F: { fingers: ['curl', 'spread', 'spread', 'spread'], thumb: 'touch', ring: { x: 38, y: 60 } },
  G: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'L', rotate: 90 },
  H: { fingers: ['up', 'up', 'curl', 'curl'], thumb: 'over', rotate: 90 },
  I: { fingers: ['curl', 'curl', 'curl', 'up'], thumb: 'over' },
  J: { fingers: ['curl', 'curl', 'curl', 'up'], thumb: 'over' },
  K: { fingers: ['up', 'diag', 'curl', 'curl'], thumb: 'between' },
  L: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'L' },
  M: { fingers: ['up', 'up', 'up', 'curl'], thumb: 'over', rotate: 180 },
  N: { fingers: ['up', 'up', 'curl', 'curl'], thumb: 'over', rotate: 180 },
  O: { special: 'O' },
  P: { fingers: ['up', 'diag', 'curl', 'curl'], thumb: 'between', rotate: 180 },
  Q: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'L', rotate: 180 },
  R: { fingers: ['up', 'up', 'curl', 'curl'], thumb: 'over', cross: true },
  S: { fingers: curl4, thumb: 'over' },
  T: { fingers: curl4, thumb: 'between' },
  U: { fingers: ['up', 'up', 'curl', 'curl'], thumb: 'over' },
  V: { fingers: ['spread', 'spread', 'curl', 'curl'], thumb: 'over' },
  W: { fingers: ['spread', 'spread', 'spread', 'curl'], thumb: 'over' },
  X: { fingers: ['bent', 'curl', 'curl', 'curl'], thumb: 'over' },
  Y: { fingers: ['curl', 'curl', 'curl', 'up'], thumb: 'out' },
  Z: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'over' },

  // generic shapes used by vocabulary signs
  open: { fingers: ['spread', 'spread', 'spread', 'spread'], thumb: 'out' },
  flat: { fingers: ['up', 'up', 'up', 'up'], thumb: 'side' },
  point: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'over' },
  pointSide: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'over', rotate: 90 },
  pointDown: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'over', rotate: 180 },
  two: { fingers: ['spread', 'spread', 'curl', 'curl'], thumb: 'over' },
  three: { fingers: ['spread', 'spread', 'curl', 'curl'], thumb: 'out' },
  four: { fingers: ['spread', 'spread', 'spread', 'spread'], thumb: 'across' },
  fist: { fingers: curl4, thumb: 'over' },
  thumbUp: { fingers: curl4, thumb: 'up' },
  bunch: { special: 'bunch' },
  claw: { fingers: ['bent', 'bent', 'bent', 'bent'], thumb: 'out' },
  flatSide: { fingers: ['up', 'up', 'up', 'up'], thumb: 'side', rotate: 90 },
  flatDown: { fingers: ['up', 'up', 'up', 'up'], thumb: 'side', rotate: 180 },
  thumbIndex: { fingers: ['up', 'curl', 'curl', 'curl'], thumb: 'out' },
};
