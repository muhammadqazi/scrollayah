import { useEffect, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { MinTouch, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

/** Building blocks shared by every screen, sized and coloured from the design canvas. */

const pressed = ({ pressed: p }: { pressed: boolean }) => (p ? { opacity: 0.6 } : null);

/** A 44-point icon button for headers. */
export function IconButton({
  icon,
  label,
  onPress,
  size = 22,
  filled = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  size?: number;
  filled?: boolean;
}) {
  const colors = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={({ pressed: p }) => [styles.iconButton, p && styles.dim]}>
      <Icon name={icon} color={colors.text} size={size} filled={filled} />
    </Pressable>
  );
}

/** Empty space the size of an icon button, to keep a header title centred. */
export const IconSpacer = () => <View style={styles.iconButton} />;

/** Screen header: left action, centred title (or any node), right action. */
export function Header({ left, title, right }: { left?: ReactNode; title?: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      {left ?? <IconSpacer />}
      {typeof title === 'string' ? (
        <ThemedText variant="label" accessibilityRole="header" numberOfLines={1} style={styles.headerTitle}>
          {title}
        </ThemedText>
      ) : (
        title
      )}
      {right ?? <IconSpacer />}
    </View>
  );
}

/** Round action button (the feed rail and the in-order row). `primary` is the filled black one. */
export function CircleButton({
  icon,
  label,
  onPress,
  primary = false,
  active = false,
  busy = false,
  size = 48,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  primary?: boolean;
  active?: boolean;
  busy?: boolean;
  size?: number;
}) {
  const colors = useTheme();
  const fg = primary ? colors.onAccent : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active, busy }}
      onPress={onPress}
      style={({ pressed: p }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: primary ? colors.accent : colors.background,
          borderWidth: primary ? 0 : 1,
          borderColor: colors.border,
        },
        styles.center,
        p && styles.dim,
      ]}>
      {busy ? <ActivityIndicator color={fg} /> : <Icon name={icon} color={fg} size={primary ? 16 : 20} filled={active} />}
    </Pressable>
  );
}

/** Full-width pill button (56 points). */
export function PillButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  style,
  disabled = false,
  height = 56,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'plain';
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  height?: number;
}) {
  const colors = useTheme();
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={(state) => [
        styles.pill,
        { height, borderRadius: height / 2 },
        primary && { backgroundColor: colors.accent },
        variant === 'outline' && { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
        disabled && { opacity: 0.4 },
        pressed(state),
        style,
      ]}>
      {icon && <Icon name={icon} color={primary ? colors.onAccent : colors.text} size={14} />}
      {variant === 'plain' ? (
        <ThemedText variant="body" color="textSecondary" style={{ fontSize: 14 }}>
          {label}
        </ThemedText>
      ) : (
        <ThemedText variant="label" style={{ fontSize: 16, color: primary ? colors.onAccent : colors.text }}>
          {label}
        </ThemedText>
      )}
    </Pressable>
  );
}

/** Rounded choice chip: black when selected, outlined otherwise. */
export function Chip({ label, selected = false, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const colors = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={(state) => [
        styles.chip,
        selected ? { backgroundColor: colors.accent } : { borderWidth: 1, borderColor: colors.border },
        pressed(state),
      ]}>
      <ThemedText variant="body" style={{ fontSize: 14, color: selected ? colors.onAccent : colors.text }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

/** The thin segmented bar at the top of onboarding. */
export function StepBar({ step, total }: { step: number; total: number }) {
  const colors = useTheme();
  return (
    <View style={styles.stepBar} accessibilityLabel={t('common.stepOf', { n: step, total })}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.step, { backgroundColor: i < step - 1 ? colors.accent : colors.border }]}>
          {i === step - 1 && <StepFill color={colors.accent} />}
        </View>
      ))}
    </View>
  );
}

/** The current step's segment fills in as its screen slides in (at once with Reduce Motion). */
function StepFill({ color }: { color: string }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withDelay(150, withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) })));
  }, [progress]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));
  return <Animated.View style={[styles.stepFill, { backgroundColor: color }, fill]} />;
}

/** A black-and-white switch matching the design. */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const colors = useTheme();
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ true: colors.accent, false: colors.border }}
      thumbColor={colors.background}
      ios_backgroundColor={colors.border}
    />
  );
}

/** A thin rule between rows. */
export function Divider() {
  const colors = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.divider }} />;
}

const styles = StyleSheet.create({
  iconButton: { width: MinTouch, height: MinTouch, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: MinTouch },
  headerTitle: { flex: 1, textAlign: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  dim: { opacity: 0.6 },
  pill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.lg },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  stepBar: { flex: 1, flexDirection: 'row', gap: 4 },
  step: { flex: 1, height: 3, borderRadius: 2, overflow: 'hidden' },
  stepFill: { position: 'absolute', top: 0, bottom: 0, start: 0 },
});
