import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon, FlameIcon } from '../../shared/Icons';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const DAYS = [
  { num: 30, outside: true },
  { num: 1, status: '' },
  { num: 2, status: '' },
  { num: 3, status: '' },
  { num: 4, status: '' },
  { num: 5, status: '' },
  { num: 6, status: '' },
  { num: 7, status: '' },
  { num: 8, status: '' },
  { num: 9, status: '' },
  { num: 10, status: '' },
  { num: 11, status: '' },
  { num: 12, status: '' },
  { num: 13, status: '' },
  { num: 14, status: '' },
  { num: 15, status: '' },
  { num: 16, status: '' },
  { num: 17, status: '' },
  { num: 18, status: 'complete', filledDots: 5 },
  { num: 19, status: 'partial', filledDots: 3 },
  { num: 20, status: 'complete', filledDots: 5 },
  { num: 21, status: 'locked', filledDots: 0 },
  { num: 22, status: 'draft', filledDots: 3, today: true },
  { num: 23, future: true },
  { num: 24, future: true },
  { num: 25, future: true },
  { num: 26, future: true },
  { num: 27, future: true },
  { num: 28, future: true },
  { num: 29, future: true },
  { num: 30, future: true },
  { num: 31, future: true },
  { num: 1, outside: true },
  { num: 2, outside: true },
  { num: 3, outside: true },
];

export const TrackCalendar: React.FC = () => {
  return (
    <aside className="track-calendar">
      <div className="cal-card">
        <div className="cal-header">
          <div>
            <span className="cal-eyebrow">Track</span>
            <h2 className="cal-month-title">December 2026</h2>
          </div>

          <div className="cal-nav">
            <button type="button" className="mini-icon-btn" title="Previous month">
              <ChevronLeftIcon size={14} />
            </button>
            <button type="button" className="mini-icon-btn" title="Next month">
              <ChevronRightIcon size={14} />
            </button>
          </div>
        </div>

        <div className="cal-metrics">
          <div className="cal-metric">
            <span className="cal-metric-val">4</span>
            <span className="cal-metric-label">days logged</span>
          </div>
          <div className="cal-metric-sep" />
          <div className="cal-metric">
            <span className="cal-metric-val">20</span>
            <span className="cal-metric-label">words</span>
          </div>
          <div className="cal-metric-sep" />
          <div className="cal-metric">
            <span className="cal-metric-val is-sage">
              <FlameIcon size={11} />
              4d
            </span>
            <span className="cal-metric-label">streak</span>
          </div>
        </div>

        <div className="cal-weekdays">
          {WEEKDAYS.map((day, idx) => (
            <span key={idx} className="cal-weekday">
              {day}
            </span>
          ))}
        </div>

        <div className="cal-grid">
          {DAYS.map((cell, idx) => (
            <button
              key={idx}
              type="button"
              className={[
                'cal-cell',
                cell.outside ? 'is-outside' : '',
                cell.future ? 'is-future' : '',
                cell.today ? 'is-today' : '',
                cell.status ? `status-${cell.status}` : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span className="cal-day-num">{cell.num}</span>
              {cell.status && (
                <span className="cal-dots">
                  {[0, 1, 2, 3, 4].map((dot) => (
                    <span
                      key={dot}
                      className={`cal-dot${dot < (cell.filledDots ?? 0) ? ' is-filled' : ''}`}
                    />
                  ))}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="cal-legend">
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

        <div className="cal-foot">
          <span className="cal-foot-text">3 of 5 picked today</span>
          <button type="button" className="cal-foot-link">
            Ledger →
          </button>
        </div>
      </div>
    </aside>
  );
};
