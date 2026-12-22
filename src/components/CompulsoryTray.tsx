import React from 'react';
import { ArrowRightIcon, CloseIcon } from './Icons';

const SAMPLE_SELECTED = ['Abundant', 'Authentic', 'Clarify'];

export const CompulsoryTray: React.FC = () => {
  return (
    <section className="tray-card">
      <div className="tray-left">
        <div className="tray-meta">
          <div className="tray-label">
            <span>Today’s compulsory five</span>
            <span className="tray-count">{SAMPLE_SELECTED.length} / 5</span>
          </div>
          <span className="tray-hint">2 required to continue</span>
        </div>

        <div className="tray-slots">
          {[0, 1, 2, 3, 4].map((index) => {
            const word = SAMPLE_SELECTED[index];
            if (word) {
              return (
                <div key={word} className="tray-slot is-filled">
                  <span className="tray-slot-text">{word}</span>
                  <button type="button" className="tray-slot-remove">
                    <CloseIcon size={11} />
                  </button>
                </div>
              );
            }
            return (
              <div key={index} className="tray-slot">
                <span className="tray-slot-num">0{index + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="tray-actions">
        <button type="button" className="btn-ghost">
          Clear
        </button>
        <button type="button" className="btn-primary" disabled>
          Choose 2 more
          <ArrowRightIcon size={14} />
        </button>
      </div>
    </section>
  );
};
