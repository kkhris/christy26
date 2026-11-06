import { useState } from "react";
import "./UnlockPreview.css";

export default function UnlockPreview() {
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (checking) return;
    setChecking(true);
    setMessage("");
    const password = new FormData(event.currentTarget).get("password");
    const next = new URLSearchParams(window.location.search).get("next");
    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, next }),
      });
      if (response.status === 429) {
        setMessage("Too many attempts. Please wait a minute and try again.");
      } else if (response.ok) {
        const result = await response.json();
        // Only return to this site's case pages.
        window.location.assign(/^\/projects\/[a-z0-9-]+\/$/.test(result.redirect) ? result.redirect : "/");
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
          <input
            id="unlock-password"
            name="password"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            aria-describedby={`unlock-hint${message ? " unlock-message" : ""}`}
          />
          {message && <p id="unlock-message" role="status">{message}</p>}
          <button type="submit" disabled={checking}>{checking ? "Checking…" : "Continue"}</button>
        </form>
        <p className="unlock-preview-hint" id="unlock-hint">
          You can find the password on my resume, or{" "}
          <a href="mailto:lyuchristal@gmail.com">get in touch</a>.
        </p>
      </div>
    </main>
  );
}
