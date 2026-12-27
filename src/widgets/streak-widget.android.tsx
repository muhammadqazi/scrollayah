'use no memo';
// The React Compiler would add hooks to the widget function, and widgets can't run hooks.
import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { EMPTY_STREAK } from './palette';
import type { StreakWidgetProps } from './types';

/** The reading streak and today's progress against the goal. */
const StreakWidget = (props: StreakWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const colors = env.colorScheme === 'dark' ? props.palette.dark : props.palette.light;
  return (
    <Column
      verticalArrangement="center"
      modifiers={[fillMaxSize(), cornerRadius(20), background(colors.background), paddingAll(16)]}>
      <Text color={colors.text} maxLines={1} style={{ fontSize: 44, fontWeight: '600' }}>
        {String(props.streak)}
      </Text>
      <Text color={colors.text} maxLines={1} style={{ fontSize: 13, fontWeight: '500' }}>
        {props.streakLabel}
      </Text>
      <Text color={colors.muted} maxLines={1} style={{ fontSize: 12 }}>
        {props.todayLabel}
      </Text>
    </Column>
  );
};

export default createWidget('Streak', StreakWidget, EMPTY_STREAK);
