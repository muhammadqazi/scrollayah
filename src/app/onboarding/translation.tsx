import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { OnboardingStep } from '@/components/onboarding-step';
import { TranslationList } from '@/components/pickers';
import { ThemedText } from '@/components/themed-text';
import { Toggle } from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { updateSettings, useSetting } from '@/data/settings';
import { downloadTranslation, TRANSLITERATION } from '@/data/translations';
import { t } from '@/i18n';

/** O3 · Translation and transliteration. */
export default function TranslationStep() {
  const router = useRouter();
  const translit = useSetting('transliteration');
  return (
    <OnboardingStep
      step={2}
      title={t('onb.translation.title')}
      body={t('onb.translation.body')}
      action={t('common.continue')}
      onAction={() => router.push('/onboarding/goal')}>
      <TranslationList />
      <View style={styles.row}>
        <View style={{ gap: 3, flex: 1 }}>
          <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
            {t('onb.translation.translit')}
          </ThemedText>
          <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
            {t('onb.translation.translitBody')}
          </ThemedText>
        </View>
        <Toggle
          value={translit}
          label={t('onb.translation.translit')}
          onChange={(v) => {
            updateSettings({ transliteration: v });
            if (v) downloadTranslation(TRANSLITERATION).catch(() => {});
          }}
        />
      </View>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
