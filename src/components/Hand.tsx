import React, { createContext, useContext } from 'react';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { C, SKIN_TONES } from '../theme';
import { useSkinTone } from '../state/GameContext';
import { HANDS, HandShape, ThumbState } from '../data/hands';

// The hand is drawn in a 120 x 140 box, palm towards the viewer, fingers up.
const BASE_Y = 64;
const FINGERS = [
  { x: 38, w: 12, len: 44 },
  { x: 52, w: 12, len: 50 },
  { x: 66, w: 12, len: 46 },
  { x: 79, w: 11, len: 36 },
];
const SPREAD = [-15, -4, 7, 18];
const OUTLINE = 4;

type Skin = { fill: string; shade: string; line: string };
const SkinCtx = createContext<Skin>({ ...SKIN_TONES[0], line: C.ink });
const useSkin = () => useContext(SkinCtx);

function Seg({ x1, y1, x2, y2, w, shade }: { x1: number; y1: number; x2: number; y2: number; w: number; shade?: boolean }) {
  const k = useSkin();
  return (
    <G>
      <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={k.line} strokeWidth={w + OUTLINE} strokeLinecap="round" />
      <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={shade ? k.shade : k.fill} strokeWidth={w} strokeLinecap="round" />
    </G>
  );
}

function rot(cx: number, cy: number, x: number, y: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) };
}

const Wrist = () => <Seg x1={60} y1={110} x2={60} y2={150} w={30} />;

function Thumb({ state, ring }: { state: ThumbState; ring?: { x: number; y: number } }) {
  const k = useSkin();
  switch (state) {
    case 'side':
      return <Seg x1={36} y1={102} x2={30} y2={72} w={13} />;
    case 'out':
      return <Seg x1={38} y1={100} x2={14} y2={70} w={13} />;
    case 'L':
      return <Seg x1={40} y1={96} x2={8} y2={88} w={13} />;
    case 'up':
      return <Seg x1={40} y1={84} x2={38} y2={40} w={13} />;
    case 'across':
      return <Seg x1={36} y1={102} x2={70} y2={88} w={13} />;
    case 'over':
      return <Seg x1={36} y1={98} x2={76} y2={78} w={13} />;
    case 'between':
      return <Seg x1={36} y1={100} x2={50} y2={64} w={12} />;
    case 'touch': {
      const r = ring ?? { x: 60, y: 62 };
      return (
        <G>
          <Seg x1={36} y1={100} x2={r.x - 4} y2={r.y + 6} w={12} />
          <Circle cx={r.x} cy={r.y} r={9} fill="none" stroke={k.line} strokeWidth={9} />
          <Circle cx={r.x} cy={r.y} r={9} fill="none" stroke={k.fill} strokeWidth={5} />
        </G>
      );
    }
  }
}

function Palm() {
  const k = useSkin();
  return <Rect x={32} y={58} width={58} height={60} rx={18} fill={k.fill} stroke={k.line} strokeWidth={OUTLINE / 1.2} />;
}

function Special({ kind }: { kind: 'C' | 'O' | 'bunch' }) {
  const k = useSkin();
  if (kind === 'C') {
    return (
      <G>
        <Wrist />
        <Path d="M86 34 Q 30 14 28 70 Q 30 112 84 104" fill="none" stroke={k.line} strokeWidth={30} strokeLinecap="round" />
        <Path d="M86 34 Q 30 14 28 70 Q 30 112 84 104" fill="none" stroke={k.fill} strokeWidth={26} strokeLinecap="round" />
        <Path d="M70 30 Q 44 30 40 50" fill="none" stroke={k.shade} strokeWidth={3} strokeLinecap="round" />
        <Path d="M70 98 Q 50 100 44 88" fill="none" stroke={k.shade} strokeWidth={3} strokeLinecap="round" />
      </G>
    );
  }
  if (kind === 'O') {
    return (
      <G>
        <Wrist />
        <Circle cx={60} cy={68} r={28} fill="none" stroke={k.line} strokeWidth={26} />
        <Circle cx={60} cy={68} r={28} fill="none" stroke={k.fill} strokeWidth={22} />
        <Path d="M40 52 Q 60 40 80 52" fill="none" stroke={k.shade} strokeWidth={3} strokeLinecap="round" />
      </G>
    );
  }
  // bunch: fingertips gathered upwards (la "mano a borsa")
  return (
    <G>
      <Wrist />
      {FINGERS.map((f, i) => (
        <Seg key={i} x1={f.x + f.w / 2} y1={BASE_Y + 6} x2={56 + i * 3} y2={22} w={f.w - 1} />
      ))}
      <Palm />
      {FINGERS.map((f, i) => (
        <Line key={i} x1={f.x + f.w / 2} y1={BASE_Y + 6} x2={f.x + f.w / 2 + (56 + i * 3 - f.x - f.w / 2) * 0.3} y2={BASE_Y - 8} stroke={k.fill} strokeWidth={f.w - 1} />
      ))}
      <Seg x1={36} y1={100} x2={56} y2={28} w={12} />
    </G>
  );
}

export function HandGlyph({ shape, tone: toneOverride }: { shape: HandShape; tone?: number }) {
  const globalTone = useSkinTone();
  const tone = toneOverride ?? globalTone;
  const k: Skin = { ...(SKIN_TONES[tone] ?? SKIN_TONES[0]), line: C.ink };
  return (
    <SkinCtx.Provider value={k}>
      <HandBody shape={shape} k={k} />
    </SkinCtx.Provider>
  );
}

function HandBody({ shape, k }: { shape: HandShape; k: Skin }) {
  const rotate = shape.rotate ?? 0;
  const transform = rotate ? `rotate(${rotate} 60 80)` : undefined;

  if (shape.special) {
    return (
      <G transform={transform}>
        <Special kind={shape.special} />
      </G>
    );
  }

  const fingers = shape.fingers ?? ['up', 'up', 'up', 'up'];
  const thumb = shape.thumb ?? 'side';
  const thumbBehind = thumb === 'side' || thumb === 'out' || thumb === 'L';

  const extended: React.ReactNode[] = [];
  const curled: React.ReactNode[] = [];
  // skin-coloured strokes drawn over the palm's top outline so fingers join the palm
  const joints: React.ReactNode[] = [];
  const order = shape.cross ? [1, 0, 2, 3] : [0, 1, 2, 3];

  order.forEach((i) => {
    const f = FINGERS[i];
    const st = fingers[i];
    const cx = f.x + f.w / 2;
    const by = BASE_Y + 8;
    if (st === 'curl') {
      curled.push(<Seg key={i} x1={cx} y1={BASE_Y - 2} x2={cx} y2={BASE_Y + 10} w={f.w} shade />);
      return;
    }
    let angle = 0;
    if (st === 'spread') angle = SPREAD[i];
    if (st === 'diag') angle = 32;
    if (shape.cross) angle = i === 0 ? 12 : -8;
    const len = st === 'bent' ? f.len * 0.5 : st === 'diag' ? f.len * 0.85 : f.len;
    const tip = rot(cx, by, cx, BASE_Y - len, angle);
    const j = rot(cx, by, cx, BASE_Y - 8, angle);
    joints.push(<Line key={i} x1={cx} y1={by} x2={j.x} y2={j.y} stroke={k.fill} strokeWidth={f.w} />);
    extended.push(
      <G key={i}>
        <Seg x1={cx} y1={by} x2={tip.x} y2={tip.y} w={f.w} />
        {st === 'bent' ? (
          <Circle cx={tip.x} cy={tip.y} r={f.w / 2 + 1} fill={k.shade} stroke={k.line} strokeWidth={2} />
        ) : (
          <Line
            x1={tip.x - 3}
            y1={tip.y + len * 0.45}
            x2={tip.x + 3}
            y2={tip.y + len * 0.45}
            stroke={k.shade}
            strokeWidth={2}
            strokeLinecap="round"
          />
        )}
      </G>,
    );
  });

  return (
    <G transform={transform}>
      <Wrist />
      {thumbBehind && <Thumb state={thumb} />}
      {extended}
      <Palm />
      {joints}
      {curled}
      {!thumbBehind && <Thumb state={thumb} ring={shape.ring} />}
    </G>
  );
}

export function HandSvg({ hand, size = 120, mirrored = false, tone }: { hand: string; size?: number; mirrored?: boolean; tone?: number }) {
  const shape = HANDS[hand] ?? HANDS.open;
  return (
    <Svg width={size} height={(size * 150) / 120} viewBox="0 0 120 150">
      <G transform={mirrored ? 'translate(120 0) scale(-1 1)' : undefined}>
        <HandGlyph shape={shape} tone={tone} />
      </G>
    </Svg>
  );
}
