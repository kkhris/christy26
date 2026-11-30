import { Outlet, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { startTransition, useCallback, useEffect, useMemo, useRef } from "react";
import { hasSession, isSessionCurrent, SESSION_CHANGED } from "../auth/tabSession";
import { createCaseNavigation } from "../navigation/caseNavigation";
import Sidebar from "../components/Sidebar";
import SiteFooter from "../components/SiteFooter";
import useScrollManager from "../hooks/useScrollManager";

export default function AppShell({ preloadCase, preloadCases }) {
  const mainRef = useRef(null);
  const firstLoadRef = useRef(true);
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();

  const openCase = useMemo(() => createCaseNavigation({
    isCurrent: isSessionCurrent,
    checkSession: hasSession,
    preload: preloadCase,
    commit: href => startTransition(() => navigate(href)),
    recover: href => window.location.assign(href),
    getLocation: () => window.location.pathname + window.location.search,
  }), [navigate, preloadCase]);

  const warmCase = useCallback(href => {
    if (isSessionCurrent()) preloadCase(href).catch(() => {});
  }, [preloadCase]);

  useEffect(() => {
    let started = false;
    const warm = () => {
      if (started || !isSessionCurrent()) return;
      started = true;
      // Only module code is fetched; case images/videos are not mounted here.
      preloadCases().catch(() => {});
    };
    window.addEventListener(SESSION_CHANGED, warm);
    warm();
    return () => window.removeEventListener(SESSION_CHANGED, warm);
  }, [preloadCases]);

  useScrollManager(mainRef);

  useEffect(() => {
    firstLoadRef.current = false;
  }, [location.key]);

  const transition = {
    navigationType,
    isInitialLoad: firstLoadRef.current,
    routeKey: location.key || location.pathname,
  };

  return (
    <div className="app-shell">
      <span className="font-prewarm" aria-hidden="true">
        ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789
      </span>
      <Sidebar />
      <main ref={mainRef} className="app-main">
        <Outlet context={{ scrollRootRef: mainRef, transition, openCase, warmCase }} />
        <SiteFooter />
      </main>
    </div>
  );
}
