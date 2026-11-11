import demoHtml from "../../src/components/ibm/document-review-demo.html?raw";

// Presentation-only wrappers around the live demo; its scripts and data stay intact.
const presentationStyles = `
#document-review-demo .comparison-sample{padding:20px;background:light-dark(#f6f6f6,#1b1c1f);border-radius:8px}
#document-review-demo .sample-context{margin:0 0 12px;font-size:12px;line-height:18px;font-weight:400}
#document-review-demo .sample-context span{display:inline-block;padding:4px 9px;border:1px solid var(--sketch-rule);border-radius:4px;color:var(--sketch-muted)}
#document-review-demo .sample-context .after{color:var(--sketch-pass);border-color:var(--sketch-pass);background:light-dark(#edf7f0,#24392c)}
#document-review-demo .sample-card{min-width:0;padding:16px;border:1px solid var(--sketch-rule);border-radius:6px;background:var(--sketch-paper)}
#document-review-demo .sample-header{padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid var(--sketch-rule)}
#document-review-demo .sample-title-row{height:32px;display:flex;align-items:center}
#document-review-demo .sample-title{display:flex;align-items:baseline;gap:8px;margin:0;font-size:14px;font-weight:400;line-height:21px}
#document-review-demo .sample-pointer{display:block;flex:none;width:14px;height:14px;color:var(--sketch-muted);transform:translateY(1px)}
#document-review-demo .sample-subtitle{width:calc(100% - 40px);margin:6px 0 0 22px;color:var(--sketch-muted);font-size:12px;line-height:19px}
#document-review-demo .variant-a .sample-title{align-items:center}
#document-review-demo .variant-a .sample-pointer{width:32px;height:32px;padding:8px;border-radius:7px;background:light-dark(#e8f0ff,#243b60);color:var(--sketch-blue);transform:none}
#document-review-demo .variant-a .sample-subtitle{margin-left:40px}
`;

const frames = [document.querySelector("#variant-a"), document.querySelector("#variant-b")];

function renderVariant(variant, appearance) {
  const doc = new DOMParser().parseFromString(demoHtml, "text/html");
  if (appearance !== "system") doc.documentElement.style.colorScheme = appearance;
  doc.querySelectorAll(".sketch-comparison > section").forEach((section, index) => {
    section.classList.add("comparison-sample", `variant-${variant}`);
    const heading = section.querySelector(".prototype-heading h3");
    const icon = section.querySelector(".prototype-heading svg");
    icon.classList.add("sample-pointer");
    const titleId = heading.id;
    section.querySelector(".prototype-heading").remove();

    const context = doc.createElement("h3");
    context.className = "sample-context";
    context.innerHTML = `<span class="${index ? "after" : ""}">${index ? "After" : "Before"}</span>`;

    const card = doc.createElement("div");
    card.className = "sample-card";
    const header = doc.createElement("header");
    header.className = "sample-header";
    header.innerHTML = `<div class="sample-title-row"><h4 class="sample-title" id="${titleId}">Interactive prototype</h4></div><p class="sample-subtitle">Explore the sidebar to navigate between views</p>`;
    header.querySelector(".sample-title").prepend(icon);
    card.append(header, section.querySelector(".prototype-viewport"));
    section.replaceChildren(context, card);
  });
  const style = doc.createElement("style");
  style.textContent = presentationStyles;
  doc.head.append(style);
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}

function setAppearance(appearance) {
  document.documentElement.style.colorScheme = appearance === "system" ? "light dark" : appearance;
  frames.forEach((frame, index) => { frame.srcdoc = renderVariant(index ? "b" : "a", appearance); });
}

window.addEventListener("message", event => {
  const frame = frames.find(frame => event.source === frame.contentWindow);
  const height = event.data?.height;
  if (frame && event.data?.type === "ibm-review-demo:resize" && Number.isFinite(height) && height >= 1000 && height <= 4000) {
    frame.style.height = `${height}px`;
  }
});
document.querySelector("#appearance").addEventListener("change", event => setAppearance(event.target.value));
setAppearance("system");
