// Daily reminder notifications (local, no server needed).
// We schedule the next 7 days one by one so the text can mention the streak,
// and skip today if the user has already practised.
import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { GameState } from '../state/types';
import { addDays, dayKey, parseDayKey } from '../utils/date';

export const remindersSupported = Platform.OS !== 'web';

let configured = false;
function configure() {
  if (configured || !remindersSupported) return;
  configured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('promemoria', {
      name: 'Promemoria giornaliero',
      importance: Notifications.AndroidImportance.DEFAULT,
    }).catch(() => {});
  }
}

export async function askPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  configure();
  try {
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    if (!req.granted) Alert.alert('Notifiche bloccate', 'Per ricevere il promemoria attivale nelle impostazioni del telefono.');
    return req.granted;
  } catch {
    return false;
  }
}

function message(s: GameState, offset: number): { title: string; body: string } {
  // tomorrow the streak is still alive only if today is already done
  if (s.streak > 0 && (offset === 0 || (offset === 1 && s.lastActive === dayKey()))) {
    return {
      title: `🔥 ${s.streak} ${s.streak === 1 ? 'giorno' : 'giorni'} di fila!`,
      body: 'Non spegnere la fiamma: bastano 3 minuti per una lezione.',
    };
  }
  const pool = [
    { title: '✋ Gesto ti aspetta', body: 'C’è una nuova cartolina da raccogliere oggi.' },
    { title: '📮 Cartoline in arrivo', body: 'Un ripasso veloce e i segni restano in memoria.' },
    { title: '⏱️ Sfida lampo?', body: 'Quante cartoline riconosci in 60 secondi?' },
    { title: '🤟 5 minuti di LIS', body: 'Inizia oggi una nuova serie.' },
  ];
  return pool[(parseDayKey(dayKey()).getDate() + offset) % pool.length];
}

/** Rebuilds the scheduled reminders from the current state. */
export async function syncReminders(s: GameState) {
  if (!remindersSupported) return;
  configure();
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!s.reminders?.enabled) return;
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return;
    const today = dayKey();
    const practisedToday = s.lastActive === today;
    const now = Date.now();
    for (let i = 0; i < 7; i++) {
      if (i === 0 && practisedToday) continue;
      const date = parseDayKey(addDays(today, i));
      date.setHours(s.reminders.hour, 0, 0, 0);
      if (date.getTime() <= now + 60_000) continue;
      const { title, body } = message(s, i);
      await Notifications.scheduleNotificationAsync({
        content: { title, body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'promemoria' },
      });
    }
  } catch {
    // notifications unavailable (e.g. Expo Go limitations): ignore
  }
}
