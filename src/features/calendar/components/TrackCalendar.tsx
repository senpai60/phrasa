import React, { useMemo, useState } from 'react';
import { ArchivedDay, REQUIRED_WORD_COUNT } from '../../daily-five';
import { WordEntry } from '../../word-pool';
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FlameIcon,
  formatShortDate,
} from '../../../shared';
import {
  WEEKDAY_LABELS,
  buildMonthGrid,
  formatMonthTitle,
  getMonthPrefix,
} from '../utils/calendarGrid';

interface TrackCalendarProps {
  todayKey: string;
  archive: ArchivedDay[];
  streak: number;
  todayCommitted: boolean;
  todayDraftCount: number;
  todayUsedCount: number;
  onInspectWord: (entry: WordEntry) => void;
  onOpenArchive: () => void;
}

type DayStatus = 'none' | 'draft' | 'locked' | 'partial' | 'complete';

function getDayStatus(
  isToday: boolean,
  archived: ArchivedDay | undefined,
  todayCommitted: boolean,
  todayDraftCount: number,
  todayUsedCount: number
): DayStatus {
  if (archived) {
    const used = archived.usedIds.filter((id) =>
      archived.words.some((w) => w.id === id)
    ).length;
    if (used >= REQUIRED_WORD_COUNT) return 'complete';
    if (used > 0) return 'partial';
    return 'locked';
  }
  if (isToday) {
    if (todayCommitted) {
      if (todayUsedCount >= REQUIRED_WORD_COUNT) return 'complete';
      if (todayUsedCount > 0) return 'partial';
      return 'locked';
    }
    if (todayDraftCount > 0) return 'draft';
  }
  return 'none';
}

export const TrackCalendar: React.FC<TrackCalendarProps> = ({
  todayKey,
  archive,
  streak,
  todayCommitted,
  todayDraftCount,
  todayUsedCount,
  onInspectWord,
  onOpenArchive,
}) => {
  const [todayYear, todayMonth] = useMemo(() => {
    const [y, m] = todayKey.split('-').map(Number);
    return [y, m - 1];
  }, [todayKey]);

  const [view, setView] = useState({ year: todayYear, month: todayMonth });
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const archiveMap = useMemo(() => {
    const map = new Map<string, ArchivedDay>();
    for (const day of archive) {
      map.set(day.dateKey, day);
    }
    return map;
  }, [archive]);

  const cells = useMemo(
    () => buildMonthGrid(view.year, view.month, todayKey),
    [view.year, view.month, todayKey]
  );

  const monthStats = useMemo(() => {
    const prefix = getMonthPrefix(view.year, view.month);
    const daysInViewMonth = archive.filter((d) => d.dateKey.startsWith(prefix));
    const completedDays = daysInViewMonth.filter(
      (d) => d.usedIds.filter((id) => d.words.some((w) => w.id === id)).length >= REQUIRED_WORD_COUNT
    ).length;
    return {
      committedDays: daysInViewMonth.length,
      completedDays,
      wordsCount: daysInViewMonth.reduce((sum, d) => sum + d.words.length, 0),
    };
  }, [archive, view.year, view.month]);

  const isCurrentMonth = view.year === todayYear && view.month === todayMonth;

  const shiftMonth = (delta: number) => {
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
    setSelectedDateKey(null);
  };

  const selectedDay = selectedDateKey ? archiveMap.get(selectedDateKey) ?? null : null;

  return (
    <aside className="track-calendar" aria-label="Daily word tracking calendar">
      <div className="cal-card">
        <div className="cal-header">
          <div>
            <span className="cal-eyebrow">Track</span>
            <h2 className="cal-month-title">
              {formatMonthTitle(view.year, view.month)}
            </h2>
          </div>

          <div className="cal-nav">
            {!isCurrentMonth && (
              <button
                type="button"
                className="cal-today-btn"
                onClick={() => {
                  setView({ year: todayYear, month: todayMonth });
                  setSelectedDateKey(null);
                }}
              >
                Today
              </button>
            )}
            <button
              type="button"
              className="mini-icon-btn"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              title="Previous month"
            >
              <ChevronLeftIcon size={14} />
            </button>
            <button
              type="button"
              className="mini-icon-btn"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              title="Next month"
            >
              <ChevronRightIcon size={14} />
            </button>
          </div>
        </div>

        <div className="cal-metrics">
          <div className="cal-metric">
            <span className="cal-metric-val">{monthStats.committedDays}</span>
            <span className="cal-metric-label">
              {monthStats.committedDays === 1 ? 'day logged' : 'days logged'}
            </span>
          </div>
          <div className="cal-metric-sep" aria-hidden="true" />
          <div className="cal-metric">
            <span className="cal-metric-val">{monthStats.wordsCount}</span>
            <span className="cal-metric-label">words</span>
          </div>
          <div className="cal-metric-sep" aria-hidden="true" />
          <div className="cal-metric">
            <span className={`cal-metric-val${streak > 0 ? ' is-sage' : ''}`}>
              <FlameIcon size={11} />
              {streak}d
            </span>
            <span className="cal-metric-label">streak</span>
          </div>
        </div>

        <div className="cal-weekdays" aria-hidden="true">
          {WEEKDAY_LABELS.map((label, idx) => (
            <span key={`${label}-${idx}`} className="cal-weekday">
              {label}
            </span>
          ))}
        </div>

        <div className="cal-grid" role="grid" aria-label={formatMonthTitle(view.year, view.month)}>
          {cells.map((cell) => {
            const archived = archiveMap.get(cell.dateKey);
            const status = getDayStatus(
              cell.isToday,
              archived,
              todayCommitted,
              todayDraftCount,
              todayUsedCount
            );
            const isSelected = selectedDateKey === cell.dateKey;
            const usedCount = archived
              ? archived.usedIds.filter((id) => archived.words.some((w) => w.id === id)).length
              : cell.isToday && todayCommitted
              ? todayUsedCount
              : cell.isToday
              ? todayDraftCount
              : 0;

            const isInteractive = Boolean(archived);
            const titleText = archived
              ? `${formatShortDate(cell.dateKey)} — 5 locked, ${usedCount}/5 used`
              : cell.isToday
              ? todayCommitted
                ? `Today — ${todayUsedCount}/5 used`
                : `Today — ${todayDraftCount}/5 chosen`
              : formatShortDate(cell.dateKey);

            return (
              <button
                key={cell.dateKey}
                type="button"
                className={[
                  'cal-cell',
                  !cell.inCurrentMonth ? 'is-outside' : '',
                  cell.isToday ? 'is-today' : '',
                  cell.isFuture ? 'is-future' : '',
                  status !== 'none' ? `status-${status}` : '',
                  isSelected ? 'is-selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                disabled={!isInteractive}
                onClick={() =>
                  setSelectedDateKey((prev) =>
                    prev === cell.dateKey ? null : cell.dateKey
                  )
                }
                title={titleText}
                aria-label={titleText}
                aria-pressed={isInteractive ? isSelected : undefined}
              >
                <span className="cal-day-num">{cell.dayNumber}</span>
                {status !== 'none' && (
                  <span className="cal-dots" aria-hidden="true">
                    {Array.from({ length: REQUIRED_WORD_COUNT }, (_, dotIdx) => (
                      <span
                        key={dotIdx}
                        className={`cal-dot${dotIdx < usedCount ? ' is-filled' : ''}`}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="cal-legend" aria-hidden="true">
          <span className="cal-legend-item">
            <span className="cal-swatch swatch-draft" />
            Picking
          </span>
          <span className="cal-legend-item">
            <span className="cal-swatch swatch-locked" />
            Locked
          </span>
          <span className="cal-legend-item">
            <span className="cal-swatch swatch-partial" />
            Used
          </span>
          <span className="cal-legend-item">
            <span className="cal-swatch swatch-complete" />
            5/5
          </span>
        </div>

        {selectedDay ? (
          <div className="cal-preview">
            <div className="cal-preview-head">
              <span className="cal-preview-date">
                {formatShortDate(selectedDay.dateKey)}
              </span>
              <span className="cal-preview-count">
                {selectedDay.usedIds.filter((id) =>
                  selectedDay.words.some((w) => w.id === id)
                ).length}{' '}
                / 5 used
              </span>
            </div>
            <div className="cal-preview-words">
              {selectedDay.words.map((entry) => {
                const used = selectedDay.usedIds.includes(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={`cal-preview-chip${used ? ' is-used' : ''}`}
                    onClick={() => onInspectWord(entry)}
                  >
                    <span>{entry.word}</span>
                    {used && <CheckIcon size={10} />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="cal-foot">
            <span className="cal-foot-text">
              {todayCommitted
                ? `${todayUsedCount} of 5 marked today`
                : todayDraftCount > 0
                ? `${todayDraftCount} of 5 picked today`
                : 'Select 5 words to stamp today'}
            </span>
            {archive.length > 0 && (
              <button
                type="button"
                className="cal-foot-link"
                onClick={onOpenArchive}
              >
                Ledger →
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
