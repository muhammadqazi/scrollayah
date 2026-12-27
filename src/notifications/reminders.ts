import * as Notifications from 'expo-notifications';

import { GOAL_TIME_CLOCK, type Goal, type GoalTime } from '@/data/settings';
import { appLanguage, LANGUAGE_INFO, t } from '@/i18n';

/**
 * One gentle reminder a day at the chosen time, plus a Friday nudge to read Surah Al-Kahf.
 * Scheduled on the phone; no server, no push token.
 */

/** Asks for permission if needed; returns whether reminders can be shown. */
export async function allowReminders(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Replaces any scheduled reminders with the daily and Friday ones for this goal and time. */
export async function scheduleReminders(goal: Goal, time: GoalTime) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const { hour, minute } = GOAL_TIME_CLOCK[time];
  await Notifications.scheduleNotificationAsync({
    content: { title: t('app.name'), body: goal === 1 ? t('reminder.daily1') : t('reminder.daily', { n: goal }) },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
  await Notifications.scheduleNotificationAsync({
    content: { title: t('app.name'), body: t('reminder.friday') },
    // Weekdays count from 1 = Sunday, so Friday is 6. A little after the daily one.
    trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 6, hour, minute: Math.min(minute + 1, 59) },
  });
}

export const cancelReminders = () => Notifications.cancelAllScheduledNotificationsAsync();

/** "6:30" for the reminder time of a choice. */
export function clockLabel(time: GoalTime): string {
  const { hour, minute } = GOAL_TIME_CLOCK[time];
  // The phone's way of writing a time in the app's language: "6:30 AM", "06:30", "٦:٣٠ ص".
  return new Date(2000, 0, 1, hour, minute).toLocaleTimeString(LANGUAGE_INFO[appLanguage()].tag, {
    hour: 'numeric',
    minute: '2-digit',
  });
}
