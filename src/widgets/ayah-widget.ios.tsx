'use no memo';
// The React Compiler would add hooks to the widget function, and widgets can't run hooks.
import { Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  layoutPriority,
  lineLimit,
  lineSpacing,
  minimumScaleFactor,
  multilineTextAlignment,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { EMPTY_AYAH } from './palette';
import type { AyahWidgetProps } from './types';

/**
 * Today's ayah. Small: the Arabic and where it is. Medium: with its meaning. Lock Screen: the
 * Arabic on two lines. Tapping opens the ayah in the app. Arabic uses the system font here: the
 * widget can't load the app's Amiri Quran.
 */
const AyahWidget = (props: AyahWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const colors = env.colorScheme === 'dark' ? props.palette.dark : props.palette.light;
  const url = `scrollayah://ayah/${props.id}`;
  const fill = { maxWidth: 10000, maxHeight: 10000 };

  if (env.widgetFamily === 'accessoryRectangular') {
    return (
      <VStack spacing={2} modifiers={[widgetURL(url), frame({ ...fill, alignment: 'leading' })]}>
        <Text
          modifiers={[
            font({ size: 15 }),
            multilineTextAlignment('trailing'),
            frame({ maxWidth: 10000, alignment: 'trailing' }),
            lineLimit(2),
            minimumScaleFactor(0.7),
          ]}>
          {props.arabic}
        </Text>
        <Text modifiers={[font({ size: 11, weight: 'semibold' }), frame({ maxWidth: 10000, alignment: 'leading' })]}>
          {props.reference}
        </Text>
      </VStack>
    );
  }

  const medium = env.widgetFamily === 'systemMedium';
  const showTranslation = medium && props.translation !== '';
  return (
    <VStack
      alignment="leading"
      spacing={medium ? 8 : 6}
      modifiers={[widgetURL(url), containerBackground(colors.background, 'widget'), frame({ ...fill, alignment: 'leading' })]}>
      <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle(colors.muted), frame({ maxWidth: 10000, alignment: 'leading' })]}>
        {props.label}
      </Text>
      <Spacer />
      <Text
        modifiers={[
          font({ size: medium ? 20 : 18 }),
          foregroundStyle(colors.text),
          multilineTextAlignment('trailing'),
          frame({ maxWidth: 10000, alignment: 'trailing' }),
          lineLimit(medium ? 2 : 4),
          lineSpacing(4),
          minimumScaleFactor(0.6),
          // Text before the gaps: without this SwiftUI gives the room to the Spacers and cuts lines.
          layoutPriority(1),
        ]}>
        {props.arabic}
      </Text>
      {showTranslation && (
        <Text
          modifiers={[
            font({ size: 13, weight: 'medium' }),
            foregroundStyle(colors.text),
            multilineTextAlignment(props.translationRtl ? 'trailing' : 'leading'),
            frame({ maxWidth: 10000, alignment: props.translationRtl ? 'trailing' : 'leading' }),
            lineLimit(2),
            layoutPriority(1),
          ]}>
          {props.translation}
        </Text>
      )}
      <Spacer />
      <Text modifiers={[font({ size: 11, weight: 'medium' }), foregroundStyle(colors.muted), frame({ maxWidth: 10000, alignment: 'leading' })]}>
        {props.reference}
      </Text>
    </VStack>
  );
};

export default createWidget('Ayah', AyahWidget, EMPTY_AYAH);
