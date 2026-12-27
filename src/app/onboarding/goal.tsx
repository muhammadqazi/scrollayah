import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { OnboardingStep } from '@/components/onboarding-step';
import { GoalGrid, GoalTimeChips } from '@/components/pickers';
import { ThemedText } from '@/components/themed-text';
import { t } from '@/i18n';

/** O4 · Daily goal and best time. */
export default function GoalStep() {
  const router = useRouter();
  return (
    <OnboardingStep
      step={3}
      title={t('onb.goal.title')}
      body={t('onb.goal.body')}
      action={t('common.continue')}
      onAction={() => router.push('/onboarding/reciter')}>
      <GoalGrid />
      <View style={{ gap: 10 }}>
        <ThemedText variant="caption" color="textSecondary">
          {t('onb.goal.when')}
        </ThemedText>
        <GoalTimeChips />
      </View>
    </OnboardingStep>
  );
}
