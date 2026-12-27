import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createStore } from '@/utils/store';

/** A short message at the bottom of the screen ("Saved to Photos"), also read out by screen readers. */
const toastStore = createStore<{ id: number; text: string } | null>(null);
let nextId = 0;

/**
 * Every mounted ToastHost, oldest first. On iOS a modal (the share screen, the menu and what it
 * opens) covers the root view, so a screen that shows toasts carries its own host and only the
 * newest one draws: the one on top.
 */
const hostStore = createStore<number[]>([]);
let nextHost = 0;

export function showToast(text: string) {
  toastStore.set({ id: ++nextId, text });
  AccessibilityInfo.announceForAccessibility(text);
}

export function ToastHost() {
  const [me] = useState(() => ++nextHost);
  const top = hostStore.useValue((hosts) => hosts[hosts.length - 1] === me);
  const toast = toastStore.useValue();
  const colors = useTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    hostStore.set((hosts) => [...hosts, me]);
    return () => hostStore.set((hosts) => hosts.filter((h) => h !== me));
  }, [me]);

  useEffect(() => {
    if (!toast || !top) return;
    const timer = setTimeout(() => toastStore.set((cur) => (cur?.id === toast.id ? null : cur)), 2200);
    return () => clearTimeout(timer);
  }, [toast, top]);

  if (!toast || !top) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom: insets.bottom + 96 }]}>
      <Animated.View key={toast.id} entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} style={[styles.toast, { backgroundColor: colors.accent }]}>
        <ThemedText variant="caption" style={{ color: colors.onAccent, fontSize: 14 }}>
          {toast.text}
        </ThemedText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: { paddingHorizontal: Spacing.md, paddingVertical: 10, borderRadius: 20, maxWidth: '86%' },
});
