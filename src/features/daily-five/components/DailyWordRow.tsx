import React from 'react';
import { WordEntry } from '../../word-pool';
import { CheckIcon, ExpandIcon, VolumeIcon, speakWord } from '../../../shared';

interface DailyWordRowProps {
  index: number;
  entry: WordEntry;
  used: boolean;
  note: string;
  onToggleUsed: (wordId: string) => void;
  onNoteChange: (wordId: string, note: string) => void;
  onFocus: (entry: WordEntry) => void;
}

export const DailyWordRow: React.FC<DailyWordRowProps> = ({
  index,
  entry,
  used,
  note,
  onToggleUsed,
  onNoteChange,
  onFocus,
}) => {
  return (
    <article className={`daily-row${used ? ' is-used' : ''}`}>
      <div className="daily-index">
        <span className="daily-num">0{index + 1}</span>
        <button
          type="button"
          className={`check-circle${used ? ' is-checked' : ''}`}
          aria-pressed={used}
          aria-label={used ? `Mark ${entry.word} as unused` : `Mark ${entry.word} as used today`}
          title={used ? 'Used today' : 'Mark as used today'}
          onClick={() => onToggleUsed(entry.id)}
        >
          <CheckIcon size={13} />
        </button>
      </div>

      <div className="daily-word-head">
        <span className="word-pos-tag">
          {entry.partOfSpeech}
          {entry.isCustom ? ' · custom' : ` · ${entry.category}`}
        </span>
        <h3
          className="daily-word-title"
          onClick={() => onFocus(entry)}
          title="Open focus card"
        >
          {entry.word}
        </h3>
        <span className="daily-phonetic">{entry.phonetic}</span>
      </div>

      <div className="daily-body">
        <p className="daily-definition">{entry.definition}</p>
        <p className="daily-example">“{entry.example}”</p>
        <input
          type="text"
          className="note-input"
          value={note}
          onChange={(event) => onNoteChange(entry.id, event.target.value)}
          placeholder="Write a line where you used this word today…"
          aria-label={`Usage note for ${entry.word}`}
        />
      </div>

      <div className="daily-row-actions">
        <button
          type="button"
          className="mini-icon-btn"
          aria-label={`Pronounce ${entry.word}`}
          title="Pronounce"
          onClick={() => speakWord(entry.word)}
        >
          <VolumeIcon size={14} />
        </button>
        <button
          type="button"
          className="mini-icon-btn"
          aria-label={`Open focus view for ${entry.word}`}
          title="Focus mode"
          onClick={() => onFocus(entry)}
        >
          <ExpandIcon size={13} />
        </button>
      </div>
    </article>
  );
};
