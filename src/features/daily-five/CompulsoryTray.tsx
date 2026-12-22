import React from "react";
import { ArrowRightIcon, CloseIcon } from "../../shared/Icons";
import { useDailyFive } from "../../hooks/useDailyFive";

export const CompulsoryTray: React.FC = () => {
  const { selectedWords, selectWordInBatch, entryDailyWords } = useDailyFive();
  const remaining = 5 - selectedWords.length;
  const ready = remaining === 0;

  return (
    <section className="tray-card">
      <div className="tray-left">
        <div className="tray-meta">
          <div className="tray-label">
            <span>Today’s compulsory five</span>
            <span className="tray-count">{selectedWords.length} / 5</span>
          </div>
          <span className="tray-hint">
            {ready ? "Ready to commit" : `${remaining} required to continue`}
          </span>
        </div>

        <div className="tray-slots">
          {[0, 1, 2, 3, 4].map((index) => {
            const wordItem = selectedWords[index];
            if (wordItem) {
              return (
                <div key={wordItem.id} className="tray-slot is-filled">
                  <span className="tray-slot-text">{wordItem.word}</span>
                  <button
                    type="button"
                    className="tray-slot-remove"
                    onClick={() => selectWordInBatch(wordItem)}
                  >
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
        <button
          onClick={() => entryDailyWords(selectedWords.map((w) => w.id))}
          type="button"
          className="btn-primary"
          disabled={!ready}
        >
          {ready ? "Commit 5 words" : `Choose ${remaining} more`}
          <ArrowRightIcon size={14} />
        </button>
      </div>
    </section>
  );
};
