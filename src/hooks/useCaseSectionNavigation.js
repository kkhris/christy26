import { useCallback, useEffect, useRef, useState } from "react";
import { smoothScrollWithinContainer } from "../utils/scroll";

export default function useCaseSectionNavigation({ pageRef, scrollRootRef, sectionLinks }) {
  const [activeSection, setActiveSection] = useState(sectionLinks[0]?.id ?? "");
  const navigateRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;
    const scrollRoot = scrollRootRef?.current ?? page?.closest(".app-main");
    const sections = sectionLinks
      .map(({ id }) => page?.querySelector(`#${id}`))
      .filter(Boolean);

    if (!scrollRoot || sections.length === 0) return undefined;

    let animation = null;
    let settledTop = null;
    let frame = 0;
    let currentActive;

    const activate = (id) => {
      if (currentActive === id) return;
      currentActive = id;
      setActiveSection((current) => (current === id ? current : id));
    };

    const updateActiveSection = () => {
      frame = 0;
      if (animation) return;

      // The final scroll event can arrive after the animation's last frame.
      // Preserve a clicked, bottom-clamped section until scrolling resumes.
      if (settledTop !== null && Math.abs(scrollRoot.scrollTop - settledTop) < 1) return;
      settledTop = null;

      const rootTop = scrollRoot.getBoundingClientRect().top + scrollRoot.clientTop;
      const activationLine = rootTop + Math.max(32, scrollRoot.clientHeight * 0.12);
      let nextActive = sections[0].id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top > activationLine) break;
        nextActive = section.id;
      }

      const maxTop = Math.max(0, scrollRoot.scrollHeight - scrollRoot.clientHeight);
      const lastSection = sections[sections.length - 1];
      if (
        maxTop > 0 && scrollRoot.scrollTop >= maxTop - 1 &&
        lastSection.getBoundingClientRect().top < rootTop + scrollRoot.clientHeight
      ) {
        nextActive = lastSection.id;
      }
      activate(nextActive);
    };

    const scheduleUpdate = () => {
      if (!animation && !frame) frame = window.requestAnimationFrame(updateActiveSection);
    };

    const interrupt = () => {
      if (!animation) return;
      animation.cancel?.();
      animation = null;
      settledTop = null;
      scheduleUpdate();
    };

    const handlePointerDown = (event) => {
      // A TOC click replaces the previous animation without a transient
      // ScrollSpy update between pointerdown and click.
      if (!event.target.closest?.(".case-nav")) interrupt();
    };

    const handleKeyDown = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (!["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
      if (event.target !== document.body && !scrollRoot.contains(event.target)) return;
      interrupt();
    };

    const navigate = (sectionId) => {
      const section = sections.find(({ id }) => id === sectionId);
      if (!section) return;

      animation?.cancel?.();
      settledTop = null;
      const run = { cancel: null };
      animation = run;
      activate(sectionId);
      run.cancel = smoothScrollWithinContainer(
        scrollRoot,
        () => scrollRoot.scrollTop + section.getBoundingClientRect().top -
          scrollRoot.getBoundingClientRect().top - scrollRoot.clientTop - 32,
        1180,
        () => {
          if (animation !== run) return;
          animation = null;
          settledTop = scrollRoot.scrollTop;
        },
      );
    };

    navigateRef.current = navigate;
    scrollRoot.addEventListener("scroll", scheduleUpdate, { passive: true });
    scrollRoot.addEventListener("wheel", interrupt, { passive: true });
    scrollRoot.addEventListener("touchstart", interrupt, { passive: true });
    scrollRoot.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", scheduleUpdate);
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(page);
    scheduleUpdate();

    return () => {
      navigateRef.current = null;
      animation?.cancel?.();
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      scrollRoot.removeEventListener("scroll", scheduleUpdate);
      scrollRoot.removeEventListener("wheel", interrupt);
      scrollRoot.removeEventListener("touchstart", interrupt);
      scrollRoot.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [pageRef, scrollRootRef, sectionLinks]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, "", `${pathname}${search}`);
  }, []);

  const handleSectionNavigation = useCallback((event, sectionId) => {
    event.preventDefault();
    navigateRef.current?.(sectionId);
  }, []);

  return { activeSection, handleSectionNavigation };
}
