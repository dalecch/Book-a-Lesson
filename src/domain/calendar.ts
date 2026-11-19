import { addDaysYmd, hkInstant, hkWeekday } from "./hk";

export interface CalendarCell {
  ymd: string;
  inMonth: boolean;
}

export function monthStart(ymd: string): string {
  return `${ymd.slice(0, 7)}-01`;
}

export function shiftMonth(ymd: string, delta: number): string {
  const [year, month] = monthStart(ymd).split("-").map((part) => Number(part));
  const shifted = new Date(Date.UTC(year, month - 1 + delta, 1));
  const nextYear = shifted.getUTCFullYear();
  const nextMonth = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  return `${nextYear}-${nextMonth}-01`;
}

export function monthGrid(ymd: string): CalendarCell[][] {
  const start = monthStart(ymd);
  const prefix = start.slice(0, 8);
  let cursor = addDaysYmd(start, -hkWeekday(hkInstant(start, "12:00")));
  const weeks: CalendarCell[][] = [];
  for (let week = 0; week < 6; week += 1) {
    const row: CalendarCell[] = [];
    for (let day = 0; day < 7; day += 1) {
      row.push({ ymd: cursor, inMonth: cursor.startsWith(prefix) });
      cursor = addDaysYmd(cursor, 1);
    }
    weeks.push(row);
  }
  const last = weeks[weeks.length - 1];
  if (last?.every((cell) => !cell.inMonth)) weeks.pop();
  return weeks;
}
