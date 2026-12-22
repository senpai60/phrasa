import React from 'react';
import { CheckIcon, ExpandIcon, PlusIcon, VolumeIcon } from './Icons';

export interface WordCardProps {
  word: string;
  meaning: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string[];
  selected?: boolean;
}

export const WordCard: React.FC<WordCardProps> = ({
  word,
  meaning,
  difficulty,
  category,
  selected = false,
}) => {
  return (
    <article className={`pool-card${selected ? ' is-selected' : ''}`}>
      <div className="pool-card-top">
        <span className="word-pos-tag">{difficulty}</span>
        <span className="select-ring">
          {selected ? <CheckIcon size={13} /> : <PlusIcon size={13} />}
        </span>
      </div>

      <h3 className="pool-card-word">{word}</h3>
      <p className="pool-card-def">{meaning}</p>

      <div className="pool-card-footer">
        <span className="category-pill">{category[0]}</span>

        <div className="card-inline-actions">
          <button type="button" className="mini-icon-btn" title="Pronounce">
            <VolumeIcon size={13} />
          </button>
          <button type="button" className="mini-icon-btn" title="Details">
            <ExpandIcon size={12} />
          </button>
        </div>
      </div>
    </article>
  );
};
