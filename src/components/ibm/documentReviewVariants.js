import caseSourceStyles from "../../styles/case-source.css?raw";

// Reuse the original document, including its data, scripts and height measurement.
// B reclaims its header space inside the same outer dimensions as A.
export function headerlessVariant(sourceHtml) {
  const doc = new DOMParser().parseFromString(sourceHtml, "text/html");
  const headerMarkup = doc.querySelector(".prototype-heading").outerHTML;
  doc.querySelectorAll(".prototype-heading").forEach(header => header.remove());
  const style = doc.createElement("style");
  style.textContent = `
    #document-review-demo .prototype-card { padding-top: 12px; }
  `;
  doc.body.append(style);
  const script = doc.createElement("script");
  script.textContent = `
    (() => {
      const root = document.getElementById('document-review-demo');
      const screens = [...root.querySelectorAll('.prototype-viewport > .sketch-screen')];
      // Measure the original header offscreen using its existing typography and
      // responsive width. Keep the original all-view measurement script intact.
      const template = document.createElement('template');
      template.innerHTML = ${JSON.stringify(headerMarkup)};
      const header = template.content.firstElementChild;
      header.setAttribute('aria-hidden', 'true');
      header.inert = true;
      Object.assign(header.style, { position: 'fixed', left: '-10000px', top: '0', visibility: 'hidden', pointerEvents: 'none' });
      root.append(header);
      function fillHeaderSpace() {
        screens.forEach(screen => {
          if (!screen.clientWidth) return;
          header.style.width = screen.clientWidth + 'px';
          const headerHeight = header.getBoundingClientRect().height + parseFloat(getComputedStyle(header).marginBottom);
          const topInset = parseFloat(getComputedStyle(screen.closest('.prototype-card')).paddingTop);
          // The original script stores A's natural dashboard height inline.
          // Extend only the live dashboard, leaving its measurement clone alone.
          const height = (parseFloat(screen.style.height) + headerHeight - topInset) + 'px';
          if (screen.style.minHeight !== height) screen.style.minHeight = height;
        });
      }
      const observer = new MutationObserver(fillHeaderSpace);
      screens.forEach(screen => observer.observe(screen, { attributes: true, attributeFilter: ['style'] }));
      fillHeaderSpace();
    })();
  `;
  doc.body.append(script);
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}

// Keep the shared case-study captions and label colors isolated from the dashboard.
export function simplifyPrototypeCopy(sourceHtml) {
  const doc = new DOMParser().parseFromString(sourceHtml, "text/html");
  doc.querySelectorAll(".prototype-card").forEach(card => {
    const caption = doc.createElement("p");
    caption.className = "prototype-caption";
    caption.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5.2 4.3 19.1 9.6q.9.4 0 .8l-6 2.2a1 1 0 0 0-.6.6l-2.2 6q-.4.9-.8 0L4.3 5.2q-.5-1.4.9-.9Z"/></svg><span>Interactive prototype. Select a view from the prototype sidebar to explore!</span>`;
    card.after(caption);
  });
  const style = doc.createElement("style");
  style.textContent = caseSourceStyles + `
    #document-review-demo .prototype-caption { display: flex; align-items: center; gap: 6px; }
    #document-review-demo .prototype-caption svg { flex: none; color: #78a9ff; }
    #document-review-demo .prototype-context .before { color: light-dark(#9f2532, #f49da5); }
    #document-review-demo .prototype-context .after { color: light-dark(#176b32, #8dd5a7); }
    @container prototype-comparison (width < 706px) {
      #document-review-demo .prototype-caption { display: none; }
    }
  `;
  doc.body.append(style);
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}

