/**
 * Gamification helpers (pure functions)
 *
 * Single source of truth for XP rewards and day-streak calculation. Kept free
 * of any React Native / SQLite
 * imports so it can be unit-tested in plain node (see gamification.test.ts).
 */

export const XP_PER_CORRECT = 10;
export const XP_PER_WRONG = 2;

/**
 * Scaled reward for a correct answer in multi-try practice — accuracy pays:
 * 1st try = full XP, then 5/2/1. Wrong picks apply XP_PER_WRONG as a penalty
 * instead of the participation XP granted in the single-try flow.
 */
export const CORRECT_REWARD_SCALE = [XP_PER_CORRECT, 5, 2, 1];

export function correctRewardForTry(tryNumber: number): number {
  const n = Math.max(1, Math.floor(tryNumber || 1));
  return CORRECT_REWARD_SCALE[Math.min(n, CORRECT_REWARD_SCALE.length) - 1] ?? XP_PER_CORRECT;
}

/** Local-calendar date string (YYYY-MM-DD) for a timestamp. */
export function localDateString(ts: number = Date.now()): string {
  const d = new Date(ts);
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

/**
 * Computes the new streak value after activity at time `now`.
 * - Same local day as last activity → unchanged (min 1 once active).
 * - Exactly the previous local day → streak + 1.
 * - Anything older → reset to 1.
 */
export function nextStreakDays(
  lastActiveDate: string | null | undefined,
  currentStreak: number,
  now: number = Date.now()
): number {
  const today = localDateString(now);

  if (!lastActiveDate) return 1;
  if (lastActiveDate === today) return Math.max(1, currentStreak || 0);

  const yesterday = localDateString(now - 24 * 60 * 60 * 1000);
  if (lastActiveDate === yesterday) return (currentStreak || 0) + 1;

  return 1;
}
