# Kestrel Basin Water District demonstration site

This project follows the `gov-site` skill baseline. Kestrel Basin, Adelmar County,
and the surrounding communities are fictional. Keep the permanent demonstration banner
and `noindex, nofollow` metadata on every route. Build for WCAG 2.1 AA and Section 508,
use semantic landmarks, and retain the static-export configuration.

The experience should feel like an information-rich California special-district website,
with prominent meeting, transparency, conservation, and customer-service paths. The
bill estimator is educational only and must never be framed as an official bill.

## The water path

`public/photos/water` holds photos of each stop (0 reservoir, 1 treatment, 2 tank, 3 the main, 4 your tap, and `wide` for the home page opening), with `-p` versions for upright screens and a gray depth map for each (`.d.avif`, bright is near). `components/photo-scene.tsx` and `lib/photo-gl.ts` move the camera through them with WebGL; the plain picture stays if WebGL is missing. The home page walks the stops on scroll (`WaterPath`); pages about water show one (`<Breadcrumbs water={0..1}>`). Task pages for records, jobs and meetings stay plain on purpose. The reservoir and plant were made with an image generator and the tank, pipe and tap are Pexels photos. None of it shows a real district.

## Forms, chat and security

Asked for by Alec on January 1, 2027. These replace anything older in this file about FormSubmit or other form services.

- Every form ends in `sayThanks()` (`components/ThankYou.tsx`): a window that says "Thank you" and how to reach Alec. Nothing is sent or saved, and no form has an `action`.
- The chat opens from a plain text link on a tab at the bottom right, and from "Ask a question" in the footer (`data-ask`). `useAskTab.ts` keeps the tab on top of the phone bar (`data-action-bar`) and hides it while the footer link is on screen.
- `scripts/secure.mjs` runs after every build. It gives each page its own Content-Security-Policy and writes `out/_headers`. Inline event handlers and scripts from other sites will not run. Keep `npm audit` at 0.
- Accessibility target: WCAG 2.2 AA. Windows over the page use a native `<dialog>` or `useModal`.

## Documents

The PDFs in `public/documents` are tagged (PDF/UA-1) and the forms can be filled in on screen. `npm run documents` writes them from `scripts/make-documents.mjs` and `scripts/pdf/pdf.ts`, along with `content/document-sizes.json`. Never add a PDF made another way: an untagged one can't be read by a screen reader. A new meeting needs a topic in `make-documents.mjs`, and a new form needs its boxes there. Check with veraPDF (`demo-site-tools/tagged-pdf/verapdf` in the project files).
