import { startOfDay, differenceInDays } from 'date-fns';
import type { ActivityChoice } from './types';

interface Challenge {
  text: string;
  value: number;
  unit: string;
}

const challengeConfig = {
  'Flessioni': { unit: 'Flessioni', base: 20, increment: 2 },
  'Corsa': { unit: 'km', base: 3, increment: 0.2 },
  'Ciclismo': { unit: 'km', base: 10, increment: 1 },
  'Sci': { unit: 'ore', base: 1, increment: 0.1 },
};

/**
 * Generates a deterministic "daily" challenge based on the activity type.
 * The challenge value increases slightly each day but resets in a 30-day cycle
 * to keep it interesting and achievable.
 * @param activity The user's chosen activity.
 * @returns A Challenge object with the text, value, and unit.
 */
export function getDailyChallenge(activity: ActivityChoice): Challenge {
  const config = challengeConfig[activity];
  if (!config) {
    return { text: 'Riposo', value: 0, unit: '' };
  }

  // Use the number of days since a fixed epoch date to create a deterministic but changing value.
  const epoch = new Date('2024-01-01');
  const today = startOfDay(new Date());
  // The dayIndex will now loop from 0 to 29, resetting the difficulty curve each month.
  const dayIndex = differenceInDays(today, epoch) % 30;

  const value = config.base + dayIndex * config.increment;
  
  // Format the value nicely
  const formattedValue = Number.isInteger(value) ? value : parseFloat(value.toFixed(1));

  return {
    text: `${formattedValue} ${config.unit}`,
    value: formattedValue,
    unit: config.unit,
  };
}
