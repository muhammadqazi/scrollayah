import { useRouter } from 'expo-router';

import { stopPlayback } from '@/audio/player';
import { OnboardingStep } from '@/components/onboarding-step';
import { ReciterList } from '@/components/pickers';
import { t } from '@/i18n';

/** O5 · Reciter, with previews. */
export default function ReciterStep() {
  const router = useRouter();
  return (
    <OnboardingStep
      step={4}
      title={t('onb.reciter.title')}
      body={t('onb.reciter.body')}
      action={t('common.continue')}
      onAction={() => {
        stopPlayback();
        router.push('/onboarding/reminder');
      }}>
      <ReciterList />
    </OnboardingStep>
  );
}
