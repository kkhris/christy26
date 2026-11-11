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

// Case-study copy only: leave the original A HTML and its dashboard intact.
export function simplifyPrototypeCopy(sourceHtml) {
  const doc = new DOMParser().parseFromString(sourceHtml, "text/html");
  doc.querySelectorAll(".prototype-description").forEach(description => description.remove());
  doc.querySelectorAll(".prototype-card").forEach(card => {
    const caption = doc.createElement("p");
    caption.className = "prototype-caption";
    caption.textContent = "Interactive prototype · Click the sidebar to explore.";
    card.after(caption);
  });
  const style = doc.createElement("style");
  style.textContent = `
    #document-review-demo .prototype-caption { margin: 12px 0 0; color: var(--sketch-muted); font-size: 12px; line-height: 19px; }
    @container prototype-comparison (width < 706px) {
      #document-review-demo .prototype-caption { display: none; }
    }
  `;
  doc.body.append(style);
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}

