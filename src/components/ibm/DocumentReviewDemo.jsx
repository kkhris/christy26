import { useEffect, useMemo, useRef, useState } from "react";
import demoHtml from "./document-review-demo.html?raw";
import { headerlessVariant, simplifyPrototypeCopy } from "./documentReviewVariants";

// Keep the illustrative interface isolated from the portfolio's global table styles.
export default function DocumentReviewDemo({ variant = "a", label, simplifyCopy = false }) {
  const frameRef = useRef(null);
  const [height, setHeight] = useState(1220);
  const html = useMemo(() => {
    if (typeof DOMParser === "undefined") return demoHtml;
    const source = variant === "b" ? headerlessVariant(demoHtml) : demoHtml;
    return simplifyCopy ? simplifyPrototypeCopy(source) : source;
  }, [variant, simplifyCopy]);

  useEffect(() => {
    function resize(event) {
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== "ibm-review-demo:resize") return;
      const next = event.data.height;
      if (Number.isFinite(next) && next >= 200 && next <= 3000) setHeight(next);
    }
    window.addEventListener("message", resize);
    return () => window.removeEventListener("message", resize);
  }, []);

  return (
    <figure className="ibm-review-demo">
      {label ? <figcaption className="case-comparison-toolbar">{label}</figcaption> : null}
      <iframe
        ref={frameRef}
        title={label ? `${label}: conceptual Before and After prototypes` : "Interactive before and after: fictional document review"}
        srcDoc={html}
        sandbox="allow-scripts"
        style={{ height }}
      />
    </figure>
  );
}
