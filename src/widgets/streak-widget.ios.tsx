'use no memo';
// The React Compiler would add hooks to the widget function, and widgets can't run hooks.
import { Gauge, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  gaugeStyle,
  lineLimit,
  minimumScaleFactor,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { EMPTY_STREAK } from './palette';
import type { StreakWidgetProps } from './types';

/**
 * The reading streak. Small: the number of days and today's progress. Lock Screen: a ring of
 * today's ayat against the goal. Tapping opens Progress.
 */
const StreakWidget = (props: StreakWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const url = 'scrollayah://progress';

  if (env.widgetFamily === 'accessoryCircular') {
    return (
      <Gauge
        value={Math.min(props.count, props.goal)}
        min={0}
        max={props.goal}
        currentValueLabel={<Text modifiers={[font({ size: 14, weight: 'semibold' })]}>{`${props.count}/${props.goal}`}</Text>}
        modifiers={[gaugeStyle('circular'), widgetURL(url)]}
      />
    );
  }

  const colors = env.colorScheme === 'dark' ? props.palette.dark : props.palette.light;
  return (
    <VStack
      alignment="leading"
      spacing={2}
      modifiers={[
        widgetURL(url),
        containerBackground(colors.background, 'widget'),
        frame({ maxWidth: 10000, maxHeight: 10000, alignment: 'leading' }),
      ]}>
      <Spacer />
      <Text modifiers={[font({ size: 44, weight: 'semibold' }), foregroundStyle(colors.text), lineLimit(1), minimumScaleFactor(0.5)]}>
        {String(props.streak)}
      </Text>
      <Text modifiers={[font({ size: 13, weight: 'medium' }), foregroundStyle(colors.text), lineLimit(1), minimumScaleFactor(0.7)]}>
        {props.streakLabel}
      </Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle(colors.muted), lineLimit(1), minimumScaleFactor(0.7)]}>
        {props.todayLabel}
      </Text>
    </VStack>
  );
};

export default createWidget('Streak', StreakWidget, EMPTY_STREAK);
