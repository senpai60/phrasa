import { getTodayKey } from '../../../shared';

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function formatMonthTitle(year: number, monthIndex: number): string {
  const date = new Date(year, monthIndex, 1);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function buildMonthGrid(
  year: number,
  monthIndex: number,
  todayKey: string
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  // Keep grid tidy: 35 cells (5 rows) or 42 cells (6 rows) only when needed
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const dayOffset = i - startOffset;
    const cellDate = new Date(year, monthIndex, 1 + dayOffset);
    const dateKey = getTodayKey(cellDate);
    const inCurrentMonth = cellDate.getMonth() === monthIndex;
    cells.push({
      dateKey,
      dayNumber: cellDate.getDate(),
      inCurrentMonth,
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
    });
  }

  return cells;
}

export function getMonthPrefix(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}
