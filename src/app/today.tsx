import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AyahGrid } from '@/components/ayah-grid';
import { Header, IconButton } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { readingLog } from '@/data/user-db';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

/** Today's ayat again, from the "done for today" screen (same cards as Saved). */
export default function TodayScreen() {
  const router = useRouter();
  const colors = useTheme();
  const ids = readingLog.useValue((l) => l?.today.ids ?? EMPTY);
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Header left={<IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />} title={t('today.title')} />
      </View>
      <AyahGrid ids={ids} />
    </SafeAreaView>
  );
}

const EMPTY: readonly number[] = [];

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: Spacing.sm, paddingBottom: Spacing.md },
});
