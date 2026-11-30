import { Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { hasSession, isSessionCurrent, SESSION_CHANGED } from "./auth/tabSession";
import { RESUME_URL } from "./constants/site";
import AppShell from "./layouts/AppShell";
import UnlockPreview from "./pages/UnlockPreview";

function ResumeRedirect() {
  if (typeof window !== "undefined") {
    window.location.replace(RESUME_URL);
  }

  return null;
}

function SuspendedRoute({ component: Component }) {
  const [allowed, setAllowed] = useState(() => isSessionCurrent() ? true : null);
  const location = useLocation();
  useEffect(() => {
    let active = true;
    const check = () => hasSession().then(value => { if (active) setAllowed(value); }).catch(() => { if (active) setAllowed(false); });
    const changed = event => { if (active) setAllowed(!!event.detail.authenticated); };
    window.addEventListener(SESSION_CHANGED, changed);
    if (isSessionCurrent()) setAllowed(true);
    else { setAllowed(null); check(); }
    const hide = () => setAllowed(null);
    window.addEventListener('pageshow', check);
    window.addEventListener('pagehide', hide);
    return () => {
      active = false;
      window.removeEventListener(SESSION_CHANGED, changed);
      window.removeEventListener('pageshow', check);
      window.removeEventListener('pagehide', hide);
    };
  }, [location.pathname]);
  // SSR still generates private case files; they never enter the public build.
  if (typeof window !== 'undefined') {
    if (allowed === null) return null;
    if (!allowed) return <Navigate to={`/unlock?next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return <Component />;
}

export default function AppRoutes({ components, preloadCase, preloadCases }) {
  const { Home, Wildlight, BlueGuardian, NusIss, Ibm } = components;

  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/unlock" element={<UnlockPreview preloadCase={preloadCase} preloadCases={preloadCases} />} />
        <Route path="/" element={<AppShell preloadCase={preloadCase} preloadCases={preloadCases} />}>
          <Route index element={<Home />} />
          <Route path="about" element={<Navigate to="/" replace />} />
          <Route path="about-timeline-draft" element={<Navigate to="/" replace />} />
          <Route path="projects">
            <Route path="ibm" element={<SuspendedRoute component={Ibm} />} />
            <Route path="wildlight" element={<SuspendedRoute component={Wildlight} />} />
            <Route path="blue-guardian" element={<SuspendedRoute component={BlueGuardian} />} />
            <Route path="nus-iss" element={<SuspendedRoute component={NusIss} />} />
          </Route>
          <Route path="resume" element={<ResumeRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
