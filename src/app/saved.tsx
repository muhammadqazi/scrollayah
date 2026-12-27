import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AyahGrid } from '@/components/ayah-grid';
import { ThemedText } from '@/components/themed-text';
import { Header, IconButton } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useSavedIds } from '@/data/user-db';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

/** L5 · Saved: every saved ayah, newest first. */
export default function SavedScreen() {
  const router = useRouter();
  const colors = useTheme();
  const ids = useSavedIds();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Header left={<IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />} title={t('saved.title')} />
      </View>
      <AyahGrid
        ids={ids}
        empty={
          <ThemedText variant="body" color="textSecondary" style={styles.empty}>
            {t('saved.empty')}
          </ThemedText>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: Spacing.sm, paddingBottom: Spacing.md },
  empty: { textAlign: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.xxl },
});
