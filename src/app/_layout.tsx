import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';
import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Appearance, View } from 'react-native';

import { AnimatedSplash } from '@/components/animated-splash';
import { ToastHost } from '@/components/toast';
import { Fonts } from '@/constants/theme';
import { CONTENT_DB_NAME, CONTENT_DB_OPTIONS, CONTENT_DB_SOURCE } from '@/data/content-db';
import { useSetting } from '@/data/settings';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { LANGUAGE_INFO, useAppLanguage } from '@/i18n';
import { useWidgetSync } from '@/widgets/use-widget-sync';

// Keep the native (plain black) splash up until the fonts are ready and the intro takes over.
SplashScreen.preventAutoHideAsync();

const onContentDbError = (error: Error) => console.error('Content database failed to open', error);

export default function RootLayout() {
  const theme = useSetting('theme');
  const scheme = useColorScheme();
  const [introDone, setIntroDone] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    [Fonts.regular]: Manrope_400Regular,
    [Fonts.medium]: Manrope_500Medium,
    [Fonts.semibold]: Manrope_600SemiBold,
    [Fonts.quran]: AmiriQuran_400Regular,
  });

  useEffect(() => {
    // The app still works with system fonts, so carry on, but don't hide the failure.
    if (fontError) console.error('Fonts failed to load', fontError);
  }, [fontError]);

  // Light / dark from Settings; "system" follows the phone.
  useEffect(() => {
    Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
  }, [theme]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* The intro below sits outside the provider, so it plays while the database is copied on first launch. */}
      <SQLiteProvider
        databaseName={CONTENT_DB_NAME}
        assetSource={CONTENT_DB_SOURCE}
        options={CONTENT_DB_OPTIONS}
        onError={onContentDbError}>
        <Screens />
      </SQLiteProvider>
      {!introDone && <AnimatedSplash onFinish={() => setIntroDone(true)} />}
      <StatusBar style={introDone ? 'auto' : 'light'} />
    </ThemeProvider>
  );
}

/**
 * The app's screens. A new language remounts them so every t() runs again (screens call t() while
 * rendering, and the compiler would otherwise keep the old words). This listens for the language
 * itself because SQLiteProvider doesn't re-render its children. Arabic and Urdu lay out right to
 * left here, in JS, so switching needs no restart.
 */
function Screens() {
  const colors = useTheme();
  const language = useAppLanguage();
  useWidgetSync();
  const modal = { presentation: 'fullScreenModal', animation: 'slide_from_bottom' } as const;
  return (
    <View key={language} style={{ flex: 1, direction: LANGUAGE_INFO[language].rtl ? 'rtl' : 'ltr' }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="menu" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="search" options={{ animation: 'fade' }} />
        <Stack.Screen name="done" options={{ ...modal, animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="share/[id]" options={modal} />
      </Stack>
      <ToastHost />
    </View>
  );
}
