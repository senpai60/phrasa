import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FlameIcon,
  MoonIcon,
  SlidersIcon,
  SunIcon,
  WinCloseIcon,
  WinMaximizeIcon,
  WinMinimizeIcon,
  WinRestoreIcon,
} from "../../shared/Icons";
import { PreferencesModal } from "../preferences/PreferencesModal";
import { DEFAULT_TTS_VOICE } from "../../shared/voices";

type HeaderProps = {
  archiveCount: number;
  prefsOpen: boolean;
  onPrefsOpenChange: (open: boolean) => void;
  resumeFileName: string;
  linkedinFileName: string;
  onResumeFileChange: (fileName: string) => void;
  onLinkedinFileChange: (fileName: string) => void;
};

export const Header: React.FC<HeaderProps> = ({
  archiveCount,
  prefsOpen,
  onPrefsOpenChange,
  resumeFileName,
  linkedinFileName,
  onResumeFileChange,
  onLinkedinFileChange,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isArchive = location.pathname.startsWith("/archive");
  const isInterview = location.pathname.startsWith("/interview");
  const isToday = location.pathname === "/";
  const [appearance, setAppearance] = useState<"paper" | "ink">("paper");
  const [poolSize, setPoolSize] = useState<8 | 12 | 16>(8);
  const [ttsVoice, setTtsVoice] = useState<TtsVoice>(DEFAULT_TTS_VOICE);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const controls = window.windowControls;
    if (!controls) return;
    controls.isMaximized().then(setIsMaximized);
    return controls.onMaximizedChange(setIsMaximized);
  }, []);

  useEffect(() => {
    window.PreferencesApi?.get().then((res) => {
      if (!res?.ok) return;
      setAppearance(res.preferences.appearance);
      setPoolSize(res.preferences.dailyRandomPoolSize);
      setTtsVoice(res.preferences.ttsVoice ?? DEFAULT_TTS_VOICE);
      setHasApiKey(res.preferences.hasGeminiApiKey);
      document.documentElement.setAttribute(
        "data-theme",
        res.preferences.appearance,
      );
    });
  }, []);

  const handleAppearanceChange = async (mode: "paper" | "ink") => {
    setAppearance(mode);
    document.documentElement.setAttribute("data-theme", mode);
    await window.PreferencesApi?.updateAppearance(mode);
  };

  const handlePoolSizeChange = async (count: 8 | 12 | 16) => {
    setPoolSize(count);
    await window.PreferencesApi?.updateDailyRandomPoolSize(count);
  };

  const handleTtsVoiceChange = async (voice: TtsVoice) => {
    setTtsVoice(voice);
    await window.PreferencesApi?.updateTtsVoice(voice);
  };

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">Pharasa</span>
          <span className="brand-dot" />
          <span className="brand-tag">five daily</span>
        </div>

        <nav className="nav-tabs no-drag">
          <button
            type="button"
            className={`nav-tab${isToday ? " is-active" : ""}`}
            onClick={() => navigate("/")}
          >
            Today
          </button>
          <button
            type="button"
            className={`nav-tab${isArchive ? " is-active" : ""}`}
            onClick={() => navigate("/archive")}
          >
            Archive
            {archiveCount > 0 && (
              <span className="nav-tab-badge">{archiveCount}</span>
            )}
          </button>
          <button
            type="button"
            className={`nav-tab${isInterview ? " is-active" : ""}`}
            onClick={() => navigate("/interview")}
          >
            Interview
          </button>
        </nav>

        <div className="header-right no-drag">
          <div className="header-actions">
            <div className="streak-pill is-live">
              <FlameIcon size={12} />
              <span>4d</span>
            </div>

            <button
              type="button"
              className="icon-btn"
              title="Switch theme"
              onClick={() =>
                handleAppearanceChange(appearance === "paper" ? "ink" : "paper")
              }
            >
              {appearance === "paper" ? (
                <MoonIcon size={15} />
              ) : (
                <SunIcon size={15} />
              )}
            </button>

            <button
              type="button"
              className="icon-btn"
              title="Preferences"
              onClick={() => onPrefsOpenChange(true)}
            >
              <SlidersIcon size={15} />
            </button>
          </div>

          <span className="header-divider" />

          <div className="win-controls">
            <button
              type="button"
              className="win-btn"
              title="Minimize"
              onClick={() => window.windowControls?.minimize()}
            >
              <WinMinimizeIcon size={13} />
            </button>
            <button
              type="button"
              className="win-btn"
              title={isMaximized ? "Restore" : "Maximize"}
              onClick={() => window.windowControls?.toggleMaximize()}
            >
              {isMaximized ? (
                <WinRestoreIcon size={12} />
              ) : (
                <WinMaximizeIcon size={11} />
              )}
            </button>
            <button
              type="button"
              className="win-btn is-close"
              title="Close"
              onClick={() => window.windowControls?.close()}
            >
              <WinCloseIcon size={13} />
            </button>
          </div>
        </div>
      </header>

      <PreferencesModal
        open={prefsOpen}
        appearance={appearance}
        poolSize={poolSize}
        ttsVoice={ttsVoice}
        hasApiKey={hasApiKey}
        resumeFileName={resumeFileName}
        linkedinFileName={linkedinFileName}
        onClose={() => onPrefsOpenChange(false)}
        onAppearanceChange={handleAppearanceChange}
        onPoolSizeChange={handlePoolSizeChange}
        onTtsVoiceChange={handleTtsVoiceChange}
        onResumeFileChange={onResumeFileChange}
        onLinkedinFileChange={onLinkedinFileChange}
        onApiKeySaved={() => setHasApiKey(true)}
      />
    </>
  );
};
