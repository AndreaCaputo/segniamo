import React from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { C, MAX_WIDTH } from '../theme';

/** Bottom sheet modal. */
export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType={Platform.OS === 'web' ? 'fade' : 'slide'} onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Chiudi" />
        <View style={styles.sheet}>
          <View style={styles.grip} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(43,34,80,0.45)' },
  sheet: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    maxHeight: '92%',
    alignSelf: 'center',
    backgroundColor: C.paper,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 2.5,
    borderBottomWidth: 0,
    borderColor: C.ink,
    padding: 20,
    paddingTop: 10,
    paddingBottom: 36,
  },
  grip: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: C.inkFaint, marginBottom: 14 },
});
