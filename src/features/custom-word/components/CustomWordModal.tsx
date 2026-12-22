import React, { useState } from 'react';
import { WordCategory, WordEntry } from '../../word-pool';
import { CloseIcon, Modal } from '../../../shared';

interface CustomWordModalProps {
  open: boolean;
  canAutoSelect: boolean;
  onClose: () => void;
  onAdd: (entry: WordEntry, autoSelect: boolean) => void;
}

const CATEGORIES: WordCategory[] = ['Literary', 'Sharp', 'Calm', 'Abstract'];

export const CustomWordModal: React.FC<CustomWordModalProps> = ({
  open,
  canAutoSelect,
  onClose,
  onAdd,
}) => {
  const [word, setWord] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun');
  const [category, setCategory] = useState<WordCategory>('Literary');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [autoSelect, setAutoSelect] = useState(true);

  const resetForm = () => {
    setWord('');
    setPhonetic('');
    setPartOfSpeech('noun');
    setCategory('Literary');
    setDefinition('');
    setExample('');
    setAutoSelect(true);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanedWord = word.trim();
    const cleanedDef = definition.trim();
    if (!cleanedWord || !cleanedDef) return;

    const entry: WordEntry = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      word: cleanedWord.toLowerCase(),
      phonetic: phonetic.trim() || `/${cleanedWord.toLowerCase()}/`,
      partOfSpeech: partOfSpeech.trim() || 'word',
      definition: cleanedDef,
      example:
        example.trim() ||
        `Try weaving “${cleanedWord.toLowerCase()}” naturally into a sentence today.`,
      nuance: 'Added personally to your Pharasa lexicon.',
      category,
      isCustom: true,
    };

    onAdd(entry, canAutoSelect && autoSelect);
    resetForm();
    onClose();
  };

  const valid = word.trim().length > 0 && definition.trim().length > 0;

  return (
    <Modal open={open} onClose={handleClose} ariaLabel="Add a custom word">
      <div className="modal-header">
        <h2 className="modal-title">Add your own word</h2>
        <button type="button" className="icon-btn" onClick={handleClose} aria-label="Close modal">
          <CloseIcon size={16} />
        </button>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <div className="field-row">
          <label className="field">
            <span className="field-label">Word *</span>
            <input
              type="text"
              className="field-input"
              value={word}
              onChange={(event) => setWord(event.target.value)}
              placeholder="e.g. penumbra"
              autoFocus
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Phonetic</span>
            <input
              type="text"
              className="field-input"
              value={phonetic}
              onChange={(event) => setPhonetic(event.target.value)}
              placeholder="/pɪˈnʌm.brə/"
            />
          </label>
        </div>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Part of speech</span>
            <select
              className="field-select"
              value={partOfSpeech}
              onChange={(event) => setPartOfSpeech(event.target.value)}
            >
              <option value="noun">noun</option>
              <option value="adjective">adjective</option>
              <option value="verb">verb</option>
              <option value="adverb">adverb</option>
              <option value="phrase">phrase</option>
            </select>
          </label>
          <label className="field">
            <span className="field-label">Tone</span>
            <select
              className="field-select"
              value={category}
              onChange={(event) => setCategory(event.target.value as WordCategory)}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span className="field-label">Meaning *</span>
          <textarea
            className="field-textarea"
            value={definition}
            onChange={(event) => setDefinition(event.target.value)}
            placeholder="A concise, plain-spoken definition…"
            required
          />
        </label>

        <label className="field">
          <span className="field-label">Example sentence</span>
          <input
            type="text"
            className="field-input"
            value={example}
            onChange={(event) => setExample(event.target.value)}
            placeholder="Optional sentence showing it in context"
          />
        </label>

        {canAutoSelect && (
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={autoSelect}
              onChange={(event) => setAutoSelect(event.target.checked)}
            />
            Select immediately into today’s compulsory five
          </label>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={handleClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={!valid}>
            Add to pool
          </button>
        </div>
      </form>
    </Modal>
  );
};
