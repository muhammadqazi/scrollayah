import { Stack } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';
import { LANGUAGE_INFO, useAppLanguage } from '@/i18n';

/** Onboarding: shown once, on first launch. */
export default function OnboardingLayout() {
  const colors = useTheme();
  // Each step slides in from the side the reader moves towards (left in Arabic and Urdu). Set
  // here because Android's default is a fade, and the layout direction is set in JS, not natively.
  const rtl = LANGUAGE_INFO[useAppLanguage()].rtl;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: rtl ? 'slide_from_left' : 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
