import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AyahText } from '@/components/ayah-text';
import { ThemedText } from '@/components/themed-text';
import { PillButton } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { loadAyah, reference } from '@/data/ayat';
import { PICKTHALL, verseIdsForKeys } from '@/data/content-db';
import { ARABIC_ONLY } from '@/data/settings';
import { useTheme } from '@/hooks/use-theme';
import { LANGUAGE_INFO, t, useAppLanguage } from '@/i18n';

/**
 * O1 · Welcome. The ayah is read from the database, never typed. Its translation is Pickthall, the one
 * that ships in the app, except in Arabic, which reads the ayah on its own.
 */
const WELCOME_KEY = '94:5';

export default function WelcomeScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const colors = useTheme();
  const arabicOnly = LANGUAGE_INFO[useAppLanguage()].translation === null;
  const id = verseIdsForKeys(db, [WELCOME_KEY])[0];
  const ayah = id ? loadAyah(db, id, arabicOnly ? ARABIC_ONLY : PICKTHALL, false) : null;
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.ayah}>
        {ayah && (
          <>
            <AyahText text={ayah.text} size={54} />
            {ayah.translation && (
              <ThemedText variant="translation" style={styles.center}>
                {ayah.translation}
              </ThemedText>
            )}
            <ThemedText variant="caption" color="textSecondary">
              {reference(ayah)}
            </ThemedText>
          </>
        )}
      </View>
      <View style={styles.bottom}>
        <ThemedText variant="title" style={[styles.center, { fontSize: 26, lineHeight: 32 }]} accessibilityRole="header">
          {t('onb.welcome.title')}
        </ThemedText>
        <ThemedText variant="body" color="textSecondary" style={[styles.center, { marginBottom: Spacing.md }]}>
          {t('onb.welcome.body')}
        </ThemedText>
        <PillButton label={t('onb.welcome.start')} onPress={() => router.push('/onboarding/how')} style={{ alignSelf: 'stretch' }} />
        <ThemedText variant="caption" color="textSecondary" style={[styles.center, { fontSize: 12, marginTop: 6 }]}>
          {t('onb.welcome.privacy')}
        </ThemedText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 28, paddingBottom: Spacing.md },
  ayah: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.lg },
  bottom: { alignItems: 'center', gap: 12 },
  center: { textAlign: 'center' },
});
