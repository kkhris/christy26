# Temporary IBM prototype container comparison

With the existing Vite development server running, open:

http://127.0.0.1:4181/dev/ibm-prototype-comparison/

Version A and Version B render the same live prototype HTML from
`src/components/ibm/document-review-demo.html`. Only the presentation wrappers
and icon styling differ. Both preserve the Before/After labels, prototype title,
navigation subtitle, and original prototype interactions. Appearance can be
switched between System, Light, and Dark for comparison.

This standalone development entry is not linked to the app or included in the
production build. Version A is now integrated into the local IBM case study;
the comparison still renders its original A/B presentation around the shared
prototype content. Keep this directory available until the integration is reviewed.
