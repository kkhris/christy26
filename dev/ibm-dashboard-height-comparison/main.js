import "../../src/styles/global.css";
import "./style.css";
import demoHtml from "../../src/components/ibm/document-review-demo.html?raw";
import { headerlessVariant } from "../../src/components/ibm/documentReviewVariants";

const panels = [...document.querySelectorAll(".variant")];
const frames = panels.map(panel => panel.querySelector("iframe"));

window.addEventListener("message", event => {
  const frame = frames.find(frame => event.source === frame.contentWindow);
  const height = event.data?.height;
  if (frame && event.data?.type === "ibm-review-demo:resize" && Number.isFinite(height) && height >= 200 && height <= 4000) {
    frame.style.height = `${height}px`;
  }
});

// A receives the source unchanged. Keep both frames mounted so switching retains
// each version's independent sidebar selection and doesn't reload the prototype.
frames[0].srcdoc = demoHtml;
frames[1].srcdoc = headerlessVariant(demoHtml);

document.querySelectorAll("[data-variant]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-variant]").forEach(control => {
      const selected = control === button;
      control.classList.toggle("is-active", selected);
      control.setAttribute("aria-pressed", String(selected));
    });
    panels.forEach(panel => { panel.hidden = panel.id !== `variant-${button.dataset.variant}`; });
  });
});
