export const loadWildlight = () => import("./pages/projects/Wildlight");

export const loadBlueGuardian = () => import("./pages/projects/BlueGuardian");

export const loadNusIss = () => import("./pages/projects/NusIss");

export const loadIbm = () => import("./pages/projects/Ibm");

export function preloadCases() {
  return Promise.allSettled([loadWildlight(), loadBlueGuardian(), loadNusIss(), loadIbm()]);
}

// Called only after a successful server session check or password response.
export function preloadCase(pathname) {
  switch (pathname.replace(/\/$/, "")) {
    case "/projects/ibm": return loadIbm();
    case "/projects/wildlight": return loadWildlight();
    case "/projects/blue-guardian": return loadBlueGuardian();
    case "/projects/nus-iss": return loadNusIss();
    default: return Promise.resolve();
  }
}
