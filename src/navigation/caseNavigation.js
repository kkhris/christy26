// No content or credential caching: the gateway authorizes every module request.
export function createCaseNavigation({ isCurrent, checkSession, preload, commit, recover, getLocation }) {
  let latest = 0;

  return async function openCase(href) {
    const ticket = ++latest;
    const origin = getLocation();
    const active = () => ticket === latest && getLocation() === origin;
    try {
      if (!isCurrent() && !(await checkSession())) {
        if (active()) commit(`/unlock?next=${encodeURIComponent(href)}`);
        return;
      }
      await preload(href);
      if (active()) commit(href);
    } catch {
      // A tab from an older release may reference a removed chunk. A real
      // navigation recovers the current build instead of leaving a blank route.
      if (active()) recover(href);
    }
  };
}
