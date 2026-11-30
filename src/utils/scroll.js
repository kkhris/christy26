export function resetScrollPosition(scrollRoot) {
  if (!scrollRoot) {
    return;
  }

  scrollRoot.scrollTop = 0;
  scrollRoot.scrollLeft = 0;

  if (typeof window !== "undefined") {
    window.scrollTo(0, 0);
  }
}

// Completion comes from the animation itself, rather than a timer or native
// scrollend (each animation frame writes scrollTop directly).
export function smoothScrollWithinContainer(scrollRoot, targetTop, duration = 1180, onComplete) {
  if (!scrollRoot || typeof window === "undefined") return () => {};

  const getTarget = () => Math.max(0, Math.min(
    typeof targetTop === "function" ? targetTop() : targetTop,
    scrollRoot.scrollHeight - scrollRoot.clientHeight,
  ));
  const startTop = scrollRoot.scrollTop;
  const distance = getTarget() - startTop;
  let frame = 0;
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
    window.cancelAnimationFrame(frame);
  };

  if (Math.abs(distance) < 1) {
    scrollRoot.scrollTop = getTarget();
    scrollRoot.scrollLeft = 0;
    onComplete?.();
    return cancel;
  }

  const travel = Math.abs(distance);
  const minDuration = Math.round(duration * 0.3);
  const maxDuration = duration;
  const normalizedTravel = Math.min(travel / 800, 1);
  const resolvedDuration = Math.round(
    minDuration + (maxDuration - minDuration) * normalizedTravel,
  );
  const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const startTime = window.performance.now();

  const step = (currentTime) => {
    if (cancelled) return;
    const progress = Math.min((currentTime - startTime) / resolvedDuration, 1);
    const target = getTarget();
    scrollRoot.scrollTop = startTop + (target - startTop) * easeInOutSine(progress);

    if (progress < 1) {
      frame = window.requestAnimationFrame(step);
    } else {
      onComplete?.();
    }
  };

  frame = window.requestAnimationFrame(step);
  return cancel;
}
