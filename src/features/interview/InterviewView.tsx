import React from "react";
import { ArrowRightIcon, CheckIcon, FileTextIcon, SlidersIcon } from "../../shared/Icons";

type InterviewViewProps = {
  resumeFileName: string;
  linkedinFileName: string;
  onOpenPreferences: () => void;
};

const INTERVIEW_TRACKS = [
  {
    tag: "Behavioral",
    title: "Story & impact rounds",
    desc: "Practice STAR answers pulled directly from projects and roles on your resume.",
  },
  {
    tag: "Technical",
    title: "Role & stack deep dive",
    desc: "Expect targeted follow-ups based on your experience and listed skills.",
  },
  {
    tag: "HR Intro",
    title: "Walkthrough & fit",
    desc: "Polish your introduction, career story, and LinkedIn positioning out loud.",
  },
];

export const InterviewView: React.FC<InterviewViewProps> = ({
  resumeFileName,
  linkedinFileName,
  onOpenPreferences,
}) => {
  const readyCount = (resumeFileName ? 1 : 0) + (linkedinFileName ? 1 : 0);

  return (
    <section className="interview-page">
      <div className="page-intro">
        <div>
          <div className="eyebrow">
            <span>Interview Studio</span>
            <span className="eyebrow-sep" />
            <span>{readyCount} / 2 PDFs ready</span>
          </div>
          <h1 className="page-title">Practice interviews with AI</h1>
          <p className="page-subtitle">
            Upload your resume and LinkedIn profile PDF in Preferences. AI interview
            sessions tailored to your background will live right here.
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={onOpenPreferences}
        >
          <SlidersIcon size={13} />
          Manage PDFs in Preferences
        </button>
      </div>

      <div className="interview-docs-grid">
        <article className={`interview-doc-card${resumeFileName ? " is-ready" : ""}`}>
          <div className="interview-doc-head">
            <span className="interview-doc-icon">
              <FileTextIcon size={16} />
            </span>
            <span className={`interview-status-pill${resumeFileName ? " is-ready" : ""}`}>
              {resumeFileName ? (
                <>
                  <CheckIcon size={11} />
                  Selected
                </>
              ) : (
                "Required"
              )}
            </span>
          </div>
          <h2 className="interview-doc-title">Resume (PDF)</h2>
          <p className="interview-doc-desc">
            {resumeFileName || "Not uploaded yet — add your latest resume PDF in Preferences."}
          </p>
        </article>

        <article className={`interview-doc-card${linkedinFileName ? " is-ready" : ""}`}>
          <div className="interview-doc-head">
            <span className="interview-doc-icon">
              <FileTextIcon size={16} />
            </span>
            <span className={`interview-status-pill${linkedinFileName ? " is-ready" : ""}`}>
              {linkedinFileName ? (
                <>
                  <CheckIcon size={11} />
                  Selected
                </>
              ) : (
                "Required"
              )}
            </span>
          </div>
          <h2 className="interview-doc-title">LinkedIn Profile (PDF)</h2>
          <p className="interview-doc-desc">
            {linkedinFileName ||
              "Not uploaded yet — export your profile as PDF from LinkedIn and add it in Preferences."}
          </p>
        </article>
      </div>

      <div className="interview-section-head">
        <span className="detail-label">Planned practice modes</span>
      </div>

      <div className="interview-tracks-grid">
        {INTERVIEW_TRACKS.map((track) => (
          <article key={track.tag} className="pool-card interview-track-card">
            <span className="word-pos-tag">{track.tag}</span>
            <h3 className="interview-track-title">{track.title}</h3>
            <p className="pool-card-def">{track.desc}</p>
          </article>
        ))}
      </div>

      <div className="interview-cta-bar">
        <p className="interview-cta-note">
          {readyCount === 2
            ? "Both documents are selected. AI interview practice will be connected here next."
            : "Add both PDFs in Preferences to prepare this section for AI interview sessions."}
        </p>
        <button type="button" className="btn-primary" disabled>
          Start AI Interview (Coming soon)
          <ArrowRightIcon size={14} />
        </button>
      </div>
    </section>
  );
};
