import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { AlbumIcon, FaceIcon, MapIcon, PodiumIcon, TargetIcon } from './Icons';

export type Tab = 'home' | 'album' | 'sfide' | 'league' | 'profile';

const TABS: { id: Tab; Icon: typeof MapIcon; color: string; label: string }[] = [
  { id: 'home', Icon: MapIcon, color: C.coral, label: 'Viaggio' },
  { id: 'album', Icon: AlbumIcon, color: C.indigo, label: 'Album' },
  { id: 'sfide', Icon: TargetIcon, color: C.mint, label: 'Sfide' },
  { id: 'league', Icon: PodiumIcon, color: C.sun, label: 'Classifica' },
  { id: 'profile', Icon: FaceIcon, color: C.pink, label: 'Tu' },
];

export default function TabBar({ tab, onChange, badge }: { tab: Tab; onChange: (t: Tab) => void; badge?: Partial<Record<Tab, boolean>> }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {TABS.map(({ id, Icon, color, label }) => {
        const active = tab === id;
        return (
          <Pressable key={id} onPress={() => onChange(id)} style={styles.item} accessibilityLabel={label} accessibilityRole="tab" aria-selected={active}>
            <View style={[styles.iconWrap, active && { backgroundColor: color + '33' }]}>
              <Icon size={26} color={color} active={active} />
              {badge?.[id] && <View style={styles.dot} />}
            </View>
            <Text style={[styles.label, active && { color: C.ink }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 2.5,
    borderTopColor: C.ink,
    backgroundColor: C.paper,
    paddingTop: 6,
    paddingHorizontal: 6,
  },
  item: { flex: 1, alignItems: 'center' },
  iconWrap: { paddingHorizontal: 14, paddingVertical: 4, borderRadius: 14 },
  label: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft, marginTop: 1 },
  dot: {
    position: 'absolute',
    top: 2,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: C.coral,
    borderWidth: 2,
    borderColor: C.ink,
  },
});
