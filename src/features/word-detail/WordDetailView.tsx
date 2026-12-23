import React from "react";
import { ArrowLeftIcon, SendIcon, VolumeIcon } from "../../shared/Icons";

const SAMPLE_WORD = {
  word: "Pragmatic",
  difficulty: "hard",
  meaning:
    "Dealing with things sensibly and realistically, based on practical considerations rather than abstract theory.",
  example: "We need a pragmatic solution instead of an idealistic one.",
  category: ["personality", "professional"],
};

const SAMPLE_MESSAGES = [
  {
    role: "assistant",
    text: "Try using “pragmatic” in a sentence about work or daily life. I’ll give quick feedback.",
  },
  {
    role: "user",
    text: "Instead of rewriting the whole app, we took a pragmatic approach and fixed the slow query first.",
  },
  {
    role: "assistant",
    text: "Natural and crisp. You paired it with “approach,” which is one of the most common real-world collocations.",
  },
];

const QUICK_PROMPTS = ["More examples", "Check my sentence", "Synonyms"];

export const WordDetailView: React.FC = () => {
  return (
    <section className="detail-page">
      <div className="detail-topbar">
        <button type="button" className="btn-ghost detail-back">
          <ArrowLeftIcon size={14} />
          Back to words
        </button>
      </div>

      <div className="detail-layout">
        {/* Left: Word Details */}
        <article className="detail-card">
          <div className="detail-meta-row">
            <span className="word-pos-tag">{SAMPLE_WORD.difficulty}</span>
            <div className="detail-categories">
              {SAMPLE_WORD.category.map((tag) => (
                <span key={tag} className="category-pill">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="detail-word-row">
            <h1 className="detail-word">{SAMPLE_WORD.word}</h1>
            <button type="button" className="icon-btn" title="Pronounce">
              <VolumeIcon size={16} />
            </button>
          </div>

          <div className="detail-section">
            <span className="detail-label">Meaning</span>
            <p className="detail-meaning">{SAMPLE_WORD.meaning}</p>
          </div>

          <div className="detail-section">
            <span className="detail-label">Example</span>
            <blockquote className="detail-example">
              “{SAMPLE_WORD.example}”
            </blockquote>
          </div>

          <div className="detail-section">
            <label className="detail-label" htmlFor="word-note">
              Personal note
            </label>
            <textarea
              id="word-note"
              className="detail-note"
              rows={3}
              placeholder="Write a sentence or context where you used this word…"
            />
          </div>
        </article>

        {/* Right: Conversation Panel */}
        <aside className="chat-panel">
          <div className="chat-header">
            <div>
              <h2 className="chat-title">Conversation</h2>
              <p className="chat-subtitle">
                Practice “{SAMPLE_WORD.word}” in context
              </p>
            </div>
            <span className="chat-badge">Gemini</span>
          </div>

          <div className="chat-messages">
            {SAMPLE_MESSAGES.map((msg, index) => (
              <div
                key={index}
                className={`chat-bubble ${msg.role === "user" ? "is-user" : "is-assistant"}`}
              >
                <span className="chat-role">
                  {msg.role === "user" ? "You" : "Tutor"}
                </span>
                <p>{msg.text}</p>
              </div>
            ))}
          </div>

          <div className="chat-footer">
            <div className="chat-prompts">
              {QUICK_PROMPTS.map((prompt) => (
                <button key={prompt} type="button" className="filter-chip">
                  {prompt}
                </button>
              ))}
            </div>

            <div className="chat-composer">
              <input
                type="text"
                className="chat-input"
                placeholder={`Write a sentence with “${SAMPLE_WORD.word}”…`}
              />
              <button
                type="button"
                className="chat-send-btn"
                title="Send message"
              >
                <SendIcon size={14} />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
