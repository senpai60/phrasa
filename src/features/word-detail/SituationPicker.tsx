import React from "react";
import { ArrowRightIcon, ShuffleIcon } from "../../shared/Icons";

type SituationPickerProps = {
  word: string;
  situations: string[];
  selectedSituation: string;
  generating: boolean;
  error: string;
  onSelect: (situation: string) => void;
  onShuffle: () => void;
  onGenerate: () => void;
};

export const SituationPicker: React.FC<SituationPickerProps> = ({
  word,
  situations,
  selectedSituation,
  generating,
  error,
  onSelect,
  onShuffle,
  onGenerate,
}) => {
  return (
    <div className="sit-picker">
      <div className="sit-picker-top">
        <div>
          <span className="detail-label">Step 1 · Choose a situation</span>
          <p className="sit-desc">
            Pick one real-life scenario to practice “{word}”.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          disabled={generating}
          onClick={onShuffle}
        >
          <ShuffleIcon size={13} />
          Shuffle
        </button>
      </div>

      <div className="sit-grid">
        {situations.map((situation) => {
          const active = selectedSituation === situation;
          return (
            <button
              key={situation}
              type="button"
              disabled={generating}
              className={`sit-chip${active ? " is-active" : ""}`}
              onClick={() => onSelect(situation)}
            >
              {situation}
            </button>
          );
        })}
      </div>

      {error && <p className="sit-error">{error}</p>}

      <button
        type="button"
        className="btn-primary sit-generate-btn"
        disabled={!selectedSituation || generating}
        onClick={onGenerate}
      >
        {generating
          ? "Generating conversation…"
          : selectedSituation
          ? `Generate “${selectedSituation}” conversation`
          : "Select a situation to continue"}
        {!generating && <ArrowRightIcon size={14} />}
      </button>
    </div>
  );
};
