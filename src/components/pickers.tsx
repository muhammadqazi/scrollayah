import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { reciterBadge, reciterName } from '@/audio/reciter-name';
import { playAyah, playback, stopPlayback } from '@/audio/player';
import { initials, RECITERS, type Reciter } from '@/audio/reciters';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { ARABIC_ONLY, GOAL_TIMES, GOALS, settings, updateSettings, useSetting } from '@/data/settings';
import { downloadTranslation, translationDownloads, translationInfo, TRANSLATIONS } from '@/data/translations';
import { useTheme } from '@/hooks/use-theme';
import { LANGUAGE_INFO, LANGUAGES, languageOf, t, type Language } from '@/i18n';
import { clockLabel, scheduleReminders } from '@/notifications/reminders';

/** Radio-style choice lists shared by onboarding (O3, O5) and Settings. */

function Radio({ on }: { on: boolean }) {
  const colors = useTheme();
  return (
    <View
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: on ? 7 : 1.5,
        borderColor: on ? colors.text : colors.border,
      }}
    />
  );
}

/**
 * Settings · language: the phone's, or one of the eleven. The Quran translation follows when the
 * language has one and the reader isn't already reading one in it (Arabic only is left alone).
 */
export function LanguageList() {
  const colors = useTheme();
  const chosen = useSetting('language');

  const pick = (choice: Language | 'system') => {
    const s = settings.get();
    const wanted = LANGUAGE_INFO[languageOf(choice)].translation;
    const languageName = (id: number) => translationInfo(id)?.language;
    const follow = wanted != null && s.translation !== ARABIC_ONLY && languageName(wanted) !== languageName(s.translation);
    updateSettings(follow ? { language: choice, translation: wanted } : { language: choice });
    if (follow) downloadTranslation(wanted).catch(() => {});
    // Reminder text is written when it's scheduled, so write it again in the new language.
    if (s.reminders) scheduleReminders(s.goal, s.goalTime).catch(() => {});
  };

  const options: { id: Language | 'system'; title: string; subtitle: string }[] = [
    { id: 'system', title: t('settings.languagePhone'), subtitle: LANGUAGE_INFO[languageOf('system')].name },
    ...LANGUAGES.map((l) => ({ id: l, title: LANGUAGE_INFO[l].name, subtitle: LANGUAGE_INFO[l].english })),
  ];

  return (
    <View style={[styles.box, { borderColor: colors.border }]}>
      {options.map((o, i) => (
        <Pressable
          key={o.id}
          accessibilityRole="radio"
          accessibilityState={{ checked: o.id === chosen }}
          onPress={() => pick(o.id)}
          style={({ pressed }) => [
            styles.row,
            i < options.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.divider },
            pressed && { opacity: 0.6 },
          ]}>
          <View style={styles.rowText}>
            <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
              {o.title}
            </ThemedText>
            <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
              {o.subtitle}
            </ThemedText>
          </View>
          <Radio on={o.id === chosen} />
        </Pressable>
      ))}
    </View>
  );
}

/** O3 · translations: picking one downloads it (Pickthall is on the phone already). */
export function TranslationList() {
  const colors = useTheme();
  const chosen = useSetting('translation');
  const state = translationDownloads.useValue();

  const pick = (id: number) => {
    updateSettings({ translation: id });
    if (id !== ARABIC_ONLY) downloadTranslation(id).catch(() => {});
  };

  const options = [
    ...TRANSLATIONS.map((tr) => ({ id: tr.id, title: tr.language, subtitle: tr.name })),
    { id: ARABIC_ONLY, title: t('translation.arabicOnly'), subtitle: t('translation.noTranslation') },
  ];

  return (
    <View style={[styles.box, { borderColor: colors.border }]}>
      {options.map((o, i) => {
        const downloading = state.downloading.has(o.id);
        const failed = state.failed.has(o.id) && o.id === chosen;
        const sub = downloading ? t('translation.downloading') : failed ? t('translation.failed') : o.subtitle;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: o.id === chosen, busy: downloading }}
            onPress={() => pick(o.id)}
            style={({ pressed }) => [
              styles.row,
              i < options.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.divider },
              pressed && { opacity: 0.6 },
            ]}>
            <View style={styles.rowText}>
              <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
                {o.title}
              </ThemedText>
              <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
                {sub}
              </ThemedText>
            </View>
            {downloading ? <ActivityIndicator color={colors.textSecondary} /> : <Radio on={o.id === chosen} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const PREVIEW_VERSE = { id: 2, key: '1:2', surah: 1 };

/** O5 · reciters with a preview button (plays Al-Fatihah 1:2). */
export function ReciterList() {
  const colors = useTheme();
  const chosen = useSetting('reciter');
  const preview = playback.useValue((p) => (p.verseId === PREVIEW_VERSE.id && p.status !== 'idle' ? p.status : null));

  const styleName = (r: Reciter) =>
    r.wordTimings ? `${t(`reciter.${r.style}`)} · ${t('reciter.wordsLightUp')}` : t(`reciter.${r.style}`);
  const togglePreview = (r: Reciter) => {
    const wasPlaying = preview != null && chosen === r.id;
    updateSettings({ reciter: r.id });
    if (wasPlaying) stopPlayback();
    else playAyah(PREVIEW_VERSE, r.id);
  };

  return (
    <View style={{ gap: 10 }}>
      {RECITERS.map((r) => {
        const on = r.id === chosen;
        const playingThis = on && preview != null;
        return (
          <View key={r.id} style={[styles.reciter, { borderColor: on ? colors.text : colors.border, borderWidth: on ? 1.5 : 1 }]}>
            <View style={[styles.initials, { backgroundColor: colors.surface }]}>
              <ThemedText variant="label" style={{ fontSize: 14 }}>
                {reciterBadge(r, initials)}
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => updateSettings({ reciter: r.id })}
              style={styles.reciterName}>
              <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
                {reciterName(r)}
              </ThemedText>
              <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
                {styleName(r)}
              </ThemedText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('reciter.preview')} · ${reciterName(r)}`}
              onPress={() => togglePreview(r)}
              style={[styles.preview, { backgroundColor: on ? colors.accent : colors.surface }]}>
              {playingThis && preview === 'loading' ? (
                <ActivityIndicator color={on ? colors.onAccent : colors.text} />
              ) : (
                <Icon name={playingThis ? 'stop' : 'play'} color={on ? colors.onAccent : colors.text} size={14} />
              )}
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
  row: { height: 64, paddingHorizontal: Spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowText: { gap: 3, flex: 1 },
  reciter: { height: 72, borderRadius: Radius.md + 2, paddingStart: Spacing.md, paddingEnd: 12, flexDirection: 'row', alignItems: 'center', gap: 14 },
  initials: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  reciterName: { flex: 1, gap: 3 },
  preview: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});

/** O4 · daily goal as a 2×2 grid of cards. */
export function GoalGrid() {
  const colors = useTheme();
  const goal = useSetting('goal');
  return (
    <View style={gridStyles.grid}>
      {GOALS.map((g) => {
        const on = g === goal;
        const fg = on ? colors.onAccent : colors.text;
        return (
          <Pressable
            key={g}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => updateSettings({ goal: g })}
            style={[
              gridStyles.card,
              on ? { backgroundColor: colors.accent } : { borderWidth: 1, borderColor: colors.border },
            ]}>
            <ThemedText style={[gridStyles.n, { color: fg }]}>{g}</ThemedText>
            <View style={{ gap: 2 }}>
              <ThemedText variant="body" style={{ fontSize: 14, fontFamily: Fonts.medium, color: fg }}>
                {g === 1 ? t('goal.unit1') : t('goal.unit')}
              </ThemedText>
              <ThemedText variant="caption" style={{ fontSize: 12, color: fg, opacity: 0.65 }}>
                {t(`goal.time${g}`)}
              </ThemedText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** "Best time for you": when the daily reminder comes (clock time shown with each choice). */
export function GoalTimeChips() {
  const time = useSetting('goalTime');
  return (
    <View style={gridStyles.chips}>
      {GOAL_TIMES.map((g) => (
        <Chip key={g} label={`${t(`goalTime.${g}`)} · ${clockLabel(g)}`} selected={g === time} onPress={() => updateSettings({ goalTime: g })} />
      ))}
    </View>
  );
}

const gridStyles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { flexBasis: '47%', flexGrow: 1, height: 128, borderRadius: 20, padding: Spacing.md, justifyContent: 'space-between' },
  n: { fontFamily: Fonts.semibold, fontSize: 34, lineHeight: 40, letterSpacing: -1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
