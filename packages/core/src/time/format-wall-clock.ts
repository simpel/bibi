import { toIsoDate } from "./plain-date";
import { toZonedParts } from "./zoned-time";

const pad = ({ value }: { value: number }) => String(value).padStart(2, "0");

/**
 * An instant as `2026-08-27 14:00` on the wall clock of `timeZone` (ADR 0064): sortable and read
 * by spreadsheets as a date and time, for files handed over outside the system (csv).
 */
export function formatWallClock({ instant, timeZone }: { instant: Date; timeZone: string }) {
  const { date, time } = toZonedParts({ instant, timeZone });
  return `${toIsoDate({ date })} ${pad({ value: time.hour })}:${pad({ value: time.minute })}`;
}
