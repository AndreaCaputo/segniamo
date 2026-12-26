import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
// import each weight on its own so only these font files are bundled
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { Caveat_700Bold } from '@expo-google-fonts/caveat/700Bold';
import { GameProvider, useGame } from './src/state/GameContext';
import { C, MAX_WIDTH } from './src/theme';
import TabBar, { Tab } from './src/components/TabBar';
import HomeScreen from './src/screens/HomeScreen';
import AlbumScreen from './src/screens/AlbumScreen';
import ChallengesScreen from './src/screens/ChallengesScreen';
import LeagueScreen from './src/screens/LeagueScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LessonScreen, { LessonResult } from './src/screens/LessonScreen';
import LessonCompleteScreen from './src/screens/LessonCompleteScreen';
import LightningScreen from './src/screens/LightningScreen';
import { currentDaily, questsFor } from './src/logic/quests';
import { useBack } from './src/utils/useBack';

type Run = { lessonId: string | null };

function Root() {
  const { state, ready } = useGame();
  const [tab, setTab] = useState<Tab>('home');
  const [run, setRun] = useState<Run | null>(null);
  const [lightning, setLightning] = useState(false);
  const [result, setResult] = useState<LessonResult | null>(null);

  // after "Ricomincia da capo" the new journey starts from the map, not from the profile
  useEffect(() => {
    if (!state.onboarded) setTab('home');
  }, [state.onboarded]);

  // onboarding, lessons and the lightning challenge handle back on their own
  useBack(() => {
    if (!state.onboarded || run || lightning) return false;
    if (result) setResult(null);
    else if (tab !== 'home') setTab('home');
    else return false;
    return true;
  });

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={C.coral} size="large" />
      </View>
    );
  }

  if (!state.onboarded) {
    return (
      <SafeAreaView style={styles.flex}>
        <OnboardingScreen />
      </SafeAreaView>
    );
  }

  if (result) {
    return (
      <SafeAreaView style={styles.flex}>
        <LessonCompleteScreen result={result} onDone={() => setResult(null)} />
      </SafeAreaView>
    );
  }

  if (lightning) {
    return (
      <SafeAreaView style={styles.flex}>
        <LightningScreen onExit={() => setLightning(false)} />
      </SafeAreaView>
    );
  }

  if (run) {
    return (
      <SafeAreaView style={styles.flex}>
        <LessonScreen
          key={run.lessonId ?? 'practice'}
          lessonId={run.lessonId}
          onExit={() => setRun(null)}
          onFinish={(r) => {
            setRun(null);
            setResult(r);
          }}
        />
      </SafeAreaView>
    );
  }

  const start = (lessonId: string | null) => setRun({ lessonId });
  const daily = currentDaily(state);
  const questReady = questsFor(state).some((q) => q.value(daily) >= q.goal && !daily.claimed.includes(q.id));

  return (
    <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
      <View style={styles.flex}>
        {tab === 'home' && <HomeScreen onStart={start} />}
        {tab === 'album' && <AlbumScreen />}
        {tab === 'sfide' && <ChallengesScreen onLightning={() => setLightning(true)} onPractice={() => start(null)} />}
        {tab === 'league' && <LeagueScreen />}
        {tab === 'profile' && <ProfileScreen />}
      </View>
      <TabBar tab={tab} onChange={setTab} badge={{ sfide: questReady }} />
    </SafeAreaView>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Caveat_700Bold,
  });
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={styles.app}>
        {fontsLoaded ? (
          <GameProvider>
            <View style={styles.column}>
              <Root />
            </View>
          </GameProvider>
        ) : (
          <View style={styles.center}>
            <ActivityIndicator color={C.coral} size="large" />
          </View>
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.paper },
  // tablets: keep a phone-like column instead of stretching everything
  column: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  flex: { flex: 1, backgroundColor: C.paper },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper },
});
