import { useNavigate } from "react-router-dom";
import { acceptSession, hasSession } from "../auth/tabSession";
import { useEffect, useState, useTransition } from "react";
import ArrowIcon from "../components/ArrowIcon";
import "./UnlockPreview.css";

export default function UnlockPreview({ preloadCase, preloadCases }) {
  const navigate = useNavigate();
  const [opening, startOpening] = useTransition();
  const destination = () => {
    const next = new URLSearchParams(window.location.search).get('next');
    return /^\/projects\/(ibm|wildlight|blue-guardian|nus-iss)\/?$/.test(next || '') ? next : '/';
  };
  useEffect(() => {
    let active = true;
    const target = destination();
    hasSession().then(async valid => {
      if (!active || !valid) return;
      const requested = preloadCase(target);
      preloadCases().catch(() => {});
      await requested;
      if (active) startOpening(() => navigate(target, { replace: true }));
    }).catch(() => {});
    return () => { active = false; };
  }, [navigate, preloadCase, preloadCases]);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checking, setChecking] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (checking || opening) return;
    setChecking(true);
    setMessage("");
    const password = new FormData(event.currentTarget).get("password");
    const next = new URLSearchParams(window.location.search).get("next");
    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, next }),
      });
      if (response.status === 429) {
        setMessage("Too many attempts. Please wait a minute and try again.");
      } else if (response.ok) {
        const result = await response.json();
        // Only return to this site's case pages.
        const target = /^\/projects\/(ibm|wildlight|blue-guardian|nus-iss)\/$/.test(result.redirect) ? result.redirect : "/";
        acceptSession(result);
        // Keep the existing form on screen until the private case module is
        // ready, then enter through the original page-reveal animation.
        const requested = preloadCase(target);
        preloadCases().catch(() => {});
        await requested;
        startOpening(() => navigate(target, { replace: true }));
      } else if (response.status === 401) {
        setMessage("Incorrect password. Please try again.");
      } else {
        setMessage("Unable to check your password right now. Please try again later.");
      }
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="unlock-preview" aria-labelledby="unlock-title">
      <div className="unlock-preview-card">
        <h1 id="unlock-title">This page is password protected</h1>
        <p className="unlock-preview-subtitle">Enter the password to continue.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="unlock-password">Password</label>
          <div className="unlock-password-field">
          <input
            id="unlock-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            autoFocus
            required
            aria-describedby={`unlock-hint${message ? " unlock-message" : ""}`}
          />
          <button
            className="unlock-password-toggle"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-controls="unlock-password"
            onClick={() => setShowPassword((visible) => !visible)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              {showPassword ? <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.5 10.5 0 0 1 12 5c7 0 10 7 10 7a17 17 0 0 1-3.1 4.1M6.5 6.5A17 17 0 0 0 2 12s3 7 10 7a10.5 10.5 0 0 0 5.5-1.5" /></> : <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
            </svg>
          </button>
          </div>
          {message && <p id="unlock-message" role="status">{message}</p>}
          <button type="submit" disabled={checking || opening}>{checking || opening ? "Checking…" : "Continue"}</button>
        </form>
        <p className="unlock-preview-hint" id="unlock-hint">
          You can find the password on my resume, or{" "}
          <a href="mailto:lyuchristal@gmail.com">email me<ArrowIcon /></a>.
        </p>
      </div>
    </main>
  );
}
