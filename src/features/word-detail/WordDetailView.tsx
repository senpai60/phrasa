import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, SendIcon, VolumeIcon } from "../../shared/Icons";
import { useWordDetailContext } from "../../context/WordDetailContext";

const SAMPLE_MESSAGES = [
  {
    role: "assistant",
    text: "Try using this word in a sentence about work or daily life. I’ll give quick feedback.",
  },
  {
    role: "user",
    text: "Instead of rewriting the whole app, we took a pragmatic approach and fixed the slow query first.",
  },
  {
    role: "assistant",
    text: "Natural and crisp. Keep practicing in real conversations to make it stick.",
  },
];

const QUICK_PROMPTS = ["More examples", "Check my sentence", "Synonyms"];

export const WordDetailView: React.FC = () => {
  const { wordId } = useParams<{ wordId: string }>();
  const navigate = useNavigate();
  const { wordDetails, getWordDetails } = useWordDetailContext();

  useEffect(() => {
    if (wordId) {
      getWordDetails(wordId);
    }
  }, [wordId, getWordDetails]);

  if (!wordDetails || wordDetails.id !== wordId) {
    return (
      <section className="detail-page">
        <div className="detail-topbar">
          <button
            type="button"
            className="btn-ghost detail-back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon size={14} />
            Back to words
          </button>
        </div>
        <div className="detail-card">
          <p className="detail-meaning">Loading word details…</p>
        </div>
      </section>
    );
  }

  return (
    <section className="detail-page">
      <div className="detail-topbar">
        <button
          type="button"
          className="btn-ghost detail-back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon size={14} />
          Back to words
        </button>
      </div>

      <div className="detail-layout">
        {/* Left: Word Details */}
        <article className="detail-card">
          <div className="detail-meta-row">
            <span className="word-pos-tag">{wordDetails.difficulty}</span>
            <div className="detail-categories">
              {wordDetails.category.map((tag) => (
                <span key={tag} className="category-pill">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="detail-word-row">
            <h1 className="detail-word">{wordDetails.word}</h1>
            <button type="button" className="icon-btn" title="Pronounce">
              <VolumeIcon size={16} />
            </button>
          </div>

          <div className="detail-section">
            <span className="detail-label">Meaning</span>
            <p className="detail-meaning">{wordDetails.meaning}</p>
          </div>

          <div className="detail-section">
            <span className="detail-label">Example</span>
            <blockquote className="detail-example">
              “{wordDetails.example}”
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
                Practice “{wordDetails.word}” in context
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
                placeholder={`Write a sentence with “${wordDetails.word}”…`}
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
