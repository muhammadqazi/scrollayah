'use no memo';
// The React Compiler would add hooks to the widget function, and widgets can't run hooks.
import { Column, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { EMPTY_AYAH } from './palette';
import type { AyahWidgetProps } from './types';

/**
 * Today's ayah: the Arabic, its meaning and where it is. Android widgets in expo-widgets can't
 * open the app when tapped yet, so this one only shows the ayah.
 */
const AyahWidget = (props: AyahWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const colors = env.colorScheme === 'dark' ? props.palette.dark : props.palette.light;
  return (
    <Column modifiers={[fillMaxSize(), cornerRadius(20), background(colors.background), paddingAll(16)]}>
      <Text color={colors.muted} maxLines={1} style={{ fontSize: 11, fontWeight: '600' }}>
        {props.label}
      </Text>
      <Spacer modifiers={[height(8)]} />
      <Text color={colors.text} maxLines={3} modifiers={[fillMaxWidth()]} style={{ fontSize: 20, textAlign: 'right' }}>
        {props.arabic}
      </Text>
      {props.translation !== '' && <Spacer modifiers={[height(6)]} />}
      {props.translation !== '' && (
        <Text
          color={colors.text}
          maxLines={2}
          modifiers={[fillMaxWidth()]}
          style={{ fontSize: 13, fontWeight: '500', textAlign: props.translationRtl ? 'right' : 'left' }}>
          {props.translation}
        </Text>
      )}
      <Spacer modifiers={[height(6)]} />
      <Text color={colors.muted} maxLines={1} style={{ fontSize: 11, fontWeight: '500' }}>
        {props.reference}
      </Text>
    </Column>
  );
};

export default createWidget('Ayah', AyahWidget, EMPTY_AYAH);
