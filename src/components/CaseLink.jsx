import { useOutletContext } from "react-router-dom";

// Preserve normal anchors for new tabs, modifier keys and navigation without JS.
export default function CaseLink({ href, onClick, onPointerEnter, onFocus, target, download, ...props }) {
  const { openCase, warmCase } = useOutletContext();
  const isExternal = /^https?:\/\//.test(href);

  function handleClick(event) {
    onClick?.(event);
    if (isExternal || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || (target && target !== "_self") || download != null) return;
    event.preventDefault();
    openCase(href);
  }

  return (
    <a
      {...props}
      href={href}
      target={target}
      download={download}
      onClick={handleClick}
      onPointerEnter={event => { onPointerEnter?.(event); if (!isExternal) warmCase(href); }}
      onFocus={event => { onFocus?.(event); if (!isExternal) warmCase(href); }}
    />
  );
}
