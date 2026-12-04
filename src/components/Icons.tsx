import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { C } from '../theme';

type P = { size?: number; color?: string; muted?: boolean };

export const Flame = ({ size = 24, muted }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill={muted ? C.grayDark : C.orange} />
    <Path d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-1.5-.5-2.5 0-3.5z" fill={muted ? C.gray : C.yellow} />
  </Svg>
);

export const Heart = ({ size = 24, muted }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill={muted ? C.grayDark : C.red} />
    <Path d="M7.5 8.2a2 2 0 0 1 2-1.4" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" opacity={0.7} />
  </Svg>
);

/** Currency: a little postage stamp ("francobollo"). */
export const Gem = ({ size = 24 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 3h18v18H3z" fill={C.coral} stroke={C.ink} strokeWidth={1.8} strokeDasharray="2 1.4" />
    <Rect x={6.5} y={6.5} width={11} height={11} rx={1} fill="#FFE1DC" stroke={C.ink} strokeWidth={1.4} />
    <Path d="M9 15l2.5-3.5 2 2.5 1.5-2 1.5 3z" fill={C.coral} />
    <Circle cx={10} cy={9.5} r={1.3} fill={C.sun} />
  </Svg>
);

export const Bolt = ({ size = 24, color = C.yellow }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M13 2L4 14h7l-1 8 9-12h-7z" fill={color} />
  </Svg>
);

export const Star = ({ size = 24, color = C.white }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill={color} />
  </Svg>
);

export const Check = ({ size = 24, color = C.white }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4 12.5l5 5L20 6.5" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);

export const Cross = ({ size = 24, color = C.white }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={3.4} strokeLinecap="round" />
  </Svg>
);

export const Lock = ({ size = 24, color = C.grayDark }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={4} y={10} width={16} height={12} rx={3} fill={color} />
    <Path d="M8 10V7a4 4 0 0 1 8 0v3" stroke={color} strokeWidth={2.6} fill="none" />
  </Svg>
);

export const Chest = ({ size = 24, open }: P & { open?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={3} y={10} width={18} height={11} rx={2} fill="#C47A2C" />
    {open ? (
      <Path d="M3 10l2-6h14l2 6z" fill="#E09A45" opacity={0.6} />
    ) : (
      <Path d="M3 11a9 5 0 0 1 18 0z" fill="#E09A45" />
    )}
    <Rect x={10} y={10} width={4} height={6} rx={1} fill={C.yellow} />
    {open && <Circle cx={12} cy={8} r={3} fill={C.blue} />}
  </Svg>
);

export const Trophy = ({ size = 24, color = C.yellow }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M7 3h10v5a5 5 0 0 1-10 0z" fill={color} />
    <Path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4" stroke={color} strokeWidth={2} fill="none" />
    <Rect x={10.5} y={12} width={3} height={5} fill={color} />
    <Rect x={7} y={17} width={10} height={3} rx={1} fill={color} />
  </Svg>
);

export const HomeIcon = ({ size = 28, color = C.grayDark }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill={color} />
  </Svg>
);

export const BookIcon = ({ size = 28, color = C.grayDark }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4 4h6a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v15a2 2 0 0 1 2-2h6z" fill={color} />
  </Svg>
);

export const ShieldIcon = ({ size = 28, color = C.grayDark }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill={color} />
    <Path d="M12 7l1.5 3 3.3.4-2.4 2.3.6 3.3L12 14.4 9 16l.6-3.3-2.4-2.3 3.3-.4z" fill="#fff" opacity={0.85} />
  </Svg>
);

export const ShopIcon = ({ size = 28, color = C.grayDark }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M5 8h14l-1 13H6z" fill={color} />
    <Path d="M9 8V6a3 3 0 0 1 6 0v2" stroke={color} strokeWidth={2.2} fill="none" />
  </Svg>
);

export const UserIcon = ({ size = 28, color = C.grayDark }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx={12} cy={8} r={5} fill={color} />
    <Path d="M3 22a9 7 0 0 1 18 0z" fill={color} />
  </Svg>
);

export const CameraIcon = ({ size = 24, color = C.blue }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={2} y={6} width={15} height={12} rx={3} fill={color} />
    <Path d="M17 10l5-3v10l-5-3z" fill={color} />
  </Svg>
);

export const Dumbbell = ({ size = 24, color = C.red }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={2} y={8} width={4} height={8} rx={1} fill={color} />
    <Rect x={18} y={8} width={4} height={8} rx={1} fill={color} />
    <Rect x={5} y={6} width={3} height={12} rx={1} fill={color} />
    <Rect x={16} y={6} width={3} height={12} rx={1} fill={color} />
    <Rect x={8} y={11} width={8} height={2} fill={color} />
  </Svg>
);

type T = { size?: number; color?: string; active?: boolean };
const stroke = (active?: boolean) => ({ stroke: C.ink, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

export const MapIcon = ({ size = 28, color = C.coral, active }: T) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Path d="M3 7l7-3 8 3 7-3v17l-7 3-8-3-7 3z" fill={active ? color : C.white} {...stroke(active)} />
    <Path d="M10 4v17M18 7v17" {...stroke(active)} />
  </Svg>
);

export const AlbumIcon = ({ size = 28, color = C.indigo, active }: T) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Rect x={7} y={3} width={16} height={20} rx={2.5} fill={C.white} transform="rotate(8 15 13)" {...stroke(active)} />
    <Rect x={4} y={5} width={16} height={20} rx={2.5} fill={active ? color : C.white} {...stroke(active)} />
    <Rect x={7} y={8} width={10} height={8} rx={1.5} fill={C.white} {...stroke(active)} />
  </Svg>
);

export const TargetIcon = ({ size = 28, color = C.mint, active }: T) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Circle cx={14} cy={14} r={11} fill={active ? color : C.white} {...stroke(active)} />
    <Circle cx={14} cy={14} r={6.5} fill={C.white} {...stroke(active)} />
    <Circle cx={14} cy={14} r={2.5} fill={active ? color : C.ink} />
  </Svg>
);

export const PodiumIcon = ({ size = 28, color = C.sun, active }: T) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Rect x={10} y={7} width={8} height={18} rx={1.5} fill={active ? color : C.white} {...stroke(active)} />
    <Rect x={3} y={13} width={7} height={12} rx={1.5} fill={C.white} {...stroke(active)} />
    <Rect x={18} y={16} width={7} height={9} rx={1.5} fill={C.white} {...stroke(active)} />
  </Svg>
);

export const FaceIcon = ({ size = 28, color = C.pink, active }: T) => (
  <Svg width={size} height={size} viewBox="0 0 28 28">
    <Circle cx={14} cy={14} r={11} fill={active ? color : C.white} {...stroke(active)} />
    <Circle cx={10.5} cy={12} r={1.6} fill={C.ink} />
    <Circle cx={17.5} cy={12} r={1.6} fill={C.ink} />
    <Path d="M9.5 17q4.5 4 9 0" fill="none" {...stroke(active)} />
  </Svg>
);
