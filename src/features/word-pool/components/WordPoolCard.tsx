import React from "react";
import { WordEntry } from "../types";
import { CheckIcon, ExpandIcon, PlusIcon, VolumeIcon } from "../../../shared";
import { speakWord } from "../../../shared";

interface WordPoolCardProps {
  entry: WordEntry;
  selected: boolean;
  selectionFull: boolean;
  onToggle: (entry: WordEntry) => void;
  onPeek: (entry: WordEntry) => void;
}

export const WordPoolCard: React.FC<WordPoolCardProps> = ({
  entry,
  selected,
  selectionFull,
  onToggle,
  onPeek,
}) => {
  const isDimmed = !selected && selectionFull;

  return (
    <article
      className={`pool-card${selected ? " is-selected" : ""}${isDimmed ? " is-dimmed" : ""}`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${selected ? "Remove" : "Select"} word ${entry.word}`}
      onClick={() => onToggle(entry)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onToggle(entry);
        }
      }}
    >
      <div className="pool-card-top">
        <span className="word-pos-tag">{entry.partOfSpeech}</span>
        <span className="select-ring" aria-hidden="true">
          {selected ? <CheckIcon size={13} /> : <PlusIcon size={13} />}
        </span>
      </div>

      <h3 className="pool-card-word">{entry.word}</h3>
      <p className="pool-card-phonetic">{entry.phonetic}</p>
      <p className="pool-card-def">{entry.definition}</p>

      <div className="pool-card-footer">
        <span
          className={`category-pill${entry.isCustom ? " custom-badge" : ""}`}
        >
          {entry.isCustom ? "Custom" : entry.category}
        </span>

        <div className="card-inline-actions">
          <button
            type="button"
            className="mini-icon-btn"
            aria-label={`Pronounce ${entry.word}`}
            title="Pronounce"
            onClick={(event) => {
              event.stopPropagation();
              speakWord(entry.word);
            }}
          >
            <VolumeIcon size={13} />
          </button>
          <button
            type="button"
            className="mini-icon-btn"
            aria-label={`Read details for ${entry.word}`}
            title="Read example & nuance"
            onClick={(event) => {
              event.stopPropagation();
              onPeek(entry);
            }}
          >
            <ExpandIcon size={12} />
          </button>
        </div>
      </div>
    </article>
  );
};
