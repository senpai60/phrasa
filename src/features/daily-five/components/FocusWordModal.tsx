import React from 'react';
import { WordEntry } from '../../word-pool';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  Modal,
  PlusIcon,
  VolumeIcon,
  speakWord,
} from '../../../shared';

interface FocusWordModalProps {
  entry: WordEntry | null;
  onClose: () => void;
  /** Optional selection controls when peeking from the daily word pool */
  selectionMode?: {
    selected: boolean;
    selectionFull: boolean;
    onToggle: (entry: WordEntry) => void;
  };
  /** Optional navigation between words (e.g., inside Daily Five) */
  navigation?: {
    index: number;
    total: number;
    onPrev: () => void;
    onNext: () => void;
  };
}

export const FocusWordModal: React.FC<FocusWordModalProps> = ({
  entry,
  onClose,
  selectionMode,
  navigation,
}) => {
  if (!entry) return null;

  return (
    <Modal open={Boolean(entry)} onClose={onClose} wide ariaLabel={`Details for ${entry.word}`}>
      <div className="modal-header" style={{ marginBottom: 12 }}>
        <div className="focus-meta" style={{ marginBottom: 0 }}>
          <span className="word-pos-tag">{entry.partOfSpeech}</span>
          <span className={`category-pill${entry.isCustom ? ' custom-badge' : ''}`}>
            {entry.isCustom ? 'Custom' : entry.category}
          </span>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
          <CloseIcon size={16} />
        </button>
      </div>

      <h2 className="focus-word">{entry.word}</h2>

      <div className="focus-phonetic-row">
        <span className="focus-phonetic">{entry.phonetic}</span>
        <button
          type="button"
          className="mini-icon-btn"
          aria-label={`Pronounce ${entry.word}`}
          onClick={() => speakWord(entry.word)}
        >
          <VolumeIcon size={15} />
        </button>
      </div>

      <p className="focus-def">{entry.definition}</p>

      <blockquote className="focus-quote">“{entry.example}”</blockquote>

      {entry.nuance && (
        <div className="focus-nuance">
          <strong style={{ fontWeight: 500, color: 'var(--ink)' }}>Nuance · </strong>
          {entry.nuance}
        </div>
      )}

      <div className="focus-nav">
        {navigation ? (
          <>
            <button type="button" className="btn-secondary" onClick={navigation.onPrev}>
              <ArrowLeftIcon size={13} />
              Previous
            </button>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                color: 'var(--ink-muted)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {navigation.index + 1} / {navigation.total}
            </span>
            <button type="button" className="btn-secondary" onClick={navigation.onNext}>
              Next
              <ArrowRightIcon size={13} />
            </button>
          </>
        ) : selectionMode ? (
          <>
            <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
              {selectionMode.selected
                ? 'Claimed in today’s compulsory five'
                : selectionMode.selectionFull
                ? 'All 5 slots are full — remove one to swap'
                : 'Add to today’s compulsory five'}
            </span>
            <button
              type="button"
              className="btn-primary"
              disabled={!selectionMode.selected && selectionMode.selectionFull}
              onClick={() => {
                selectionMode.onToggle(entry);
                onClose();
              }}
            >
              {selectionMode.selected ? (
                <>
                  <CheckIcon size={14} />
                  Remove word
                </>
              ) : (
                <>
                  <PlusIcon size={14} />
                  Select word
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <span />
            <button type="button" className="btn-secondary" onClick={onClose}>
              Done
            </button>
          </>
        )}
      </div>
    </Modal>
  );
};
