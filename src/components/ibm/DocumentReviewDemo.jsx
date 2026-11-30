import { useEffect, useMemo, useRef, useState } from "react";
import demoHtml from "./document-review-demo.html?raw";
import { headerlessVariant, simplifyPrototypeCopy } from "./documentReviewVariants";

// Keep the illustrative interface isolated from the portfolio's global table styles.
export default function DocumentReviewDemo() {
  const frameRef = useRef(null);
  const [height, setHeight] = useState(1220);
  const html = useMemo(() => {
    if (typeof DOMParser === "undefined") return demoHtml;
    return simplifyPrototypeCopy(headerlessVariant(demoHtml));
  }, []);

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
      <iframe
        ref={frameRef}
        title="Interactive before and after: fictional document review"
        srcDoc={html}
        sandbox="allow-scripts"
        style={{ height }}
      />
    </figure>
  );
}
