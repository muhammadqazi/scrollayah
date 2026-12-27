import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { IconButton, PillButton, StepBar } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

export const ONBOARDING_STEPS = 5;

/** The words, then the choices, fade in just behind the slide, so moving on reads as one motion. */
const TITLE_IN = FadeIn.duration(350).delay(120);
const CONTENT_IN = FadeIn.duration(350).delay(220);

/** The frame shared by onboarding steps: back, progress, skip, title, body, content, one button. */
export function OnboardingStep({
  step,
  title,
  body,
  children,
  action,
  onAction,
  secondary,
  canSkip = true,
}: {
  step: number;
  title?: string;
  body?: string;
  children?: ReactNode;
  action: string;
  onAction: () => void;
  secondary?: { label: string; onPress: () => void };
  canSkip?: boolean;
}) {
  const router = useRouter();
  const colors = useTheme();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.top}>
        <IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />
        <StepBar step={step} total={ONBOARDING_STEPS} />
        {canSkip ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/onboarding/ready')} hitSlop={8} style={styles.skip}>
            <ThemedText variant="body" color="textSecondary" style={{ fontSize: 14 }}>
              {t('common.skip')}
            </ThemedText>
          </Pressable>
        ) : (
          <View style={styles.skip} />
        )}
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {title && (
          <Animated.View entering={TITLE_IN} style={{ gap: Spacing.sm }}>
            <ThemedText variant="title" accessibilityRole="header">
              {title}
            </ThemedText>
            {body && (
              <ThemedText variant="body" color="textSecondary">
                {body}
              </ThemedText>
            )}
          </Animated.View>
        )}
        <Animated.View entering={CONTENT_IN} style={styles.children}>
          {children}
        </Animated.View>
      </ScrollView>
      <View style={styles.bottom}>
        <PillButton label={action} onPress={onAction} />
        {secondary && <PillButton label={secondary.label} variant="plain" height={48} onPress={secondary.onPress} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingStart: 14, paddingEnd: Spacing.lg },
  skip: { minWidth: 32, paddingVertical: 12, alignItems: 'flex-end' },
  content: { flexGrow: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.lg },
  children: { flexGrow: 1, gap: Spacing.lg },
  bottom: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, gap: 4 },
});
