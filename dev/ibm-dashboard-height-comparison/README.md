# Temporary IBM dashboard height comparison

With the existing Vite development server running, open:

http://127.0.0.1:4181/dev/ibm-dashboard-height-comparison/

- **A · Current design** loads `src/components/ibm/document-review-demo.html` unchanged.
- **B · Header removed** uses the same source and scripts. It removes the two
  visible prototype headers and their dividers, then fills the recovered space
  with the sidebar and dashboard. Each gray card exactly matches its counterpart
  in A, including after viewport or font changes. There is no added caption.
- Both use the case study's 850px maximum content width. At that width, both
  versions' gray cards are 850 × 492px (Before) and 850 × 535px (After). B's
  dashboards are 468px and 511px high, with matching full-height sidebars.
- B measures the original header offscreen with the shared styles, then adds its
  recovered height to the live dashboards' minimum heights. The original script
  still measures every interactive view, keeping each card stable across views.
- Content, charts, typography, sidebar widths, horizontal spacing, and interaction
  logic are shared. Extra height stays below existing content. Sidebar state is
  retained independently when switching between A and B.
- The existing desktop notice remains in effect below 706px of content width.
- Portfolio colors and the comparison toggle are reused from `global.css`.
- B's existing generator now lives in
  `src/components/ibm/documentReviewVariants.js` and is reused by both this entry
  and the local IBM case study. The case study adds version labels, removes the
  repeated descriptions, and adds interaction captions to both embedded versions
  without editing the original A HTML.

This is a separate Vite development entry, outside `public/`, with no app route,
production entry, or link from the portfolio. Do not add it to production build
inputs or deploy it. The IBM case study remains development-only. The original
A HTML and the earlier container-style comparison at
`/dev/ibm-prototype-comparison/` are preserved.
