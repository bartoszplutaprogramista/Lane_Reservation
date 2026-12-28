export const LANES = [1, 2, 3, 4, 5, 6];

export const OPENING = 6 * 60; // 06:00
export const CLOSING = 24 * 60; // 24:00
export const STEP = 10;

export const DURATIONS = [30, 40, 50, 60, 70, 80, 90, 100, 110, 120];

// Początki wszystkich 10-minutowych slotów: 06:00, 06:10, ..., 23:50
export const TIME_SLOTS = Array.from(
  { length: (CLOSING - OPENING) / STEP },
  (_, index) => OPENING + index * STEP
);

export function formatTime(totalMinutes) {
  const hour = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const minute = String(totalMinutes % 60).padStart(2, "0");
  return `${hour}:${minute}`;
}
