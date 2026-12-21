# Batch 42–46.1 — Browser isolation and image delivery

## Evidence from local Windows run, 21 December 2026

- 47 release source files installed; 45 test files, 1,003 tests passed.
- TypeScript, ESLint, Prettier, both npm vulnerability audits and production build passed; 56 generated static entries, including discovery endpoints.
- Source asset inventory and PDF checks passed; SEO, HTTP/security and three layout audits passed.
- Full visual suite executed 514/514 route/scenario checks, but only 246/248 axe scans completed. Firefox crashed on desktop-light /experience and mobile-dark /privacy. The validator reported three failures including its incomplete inventory check (confirm from the report).
- No WCAG violation was printed in the supplied console output. 53 manual-review entries and 276 screenshots were reported; the JSON and visual review are required before acceptance.
- All 28 lab performance observations completed without execution/CLS errors. Four budget reviews: desktop credentials 1,832,788 transferred bytes, desktop services 2,531,910 bytes, mobile leadership LCP 3,548 ms and mobile GitHub LCP 3,116 ms.

## Corrections

Firefox receives a fresh browser process and context for each of its 126 planned jobs. All 514 jobs, 248 axe scans, 42 keyboard checks and screenshot requirements remain intact. Repeated crashes, page errors, incomplete scans and other failures remain hard failures; there is no retry-to-pass, skipping or rule suppression.

Responsive Next Image delivery is restored for leadership and GitHub illustrations, credential thumbnails and service media. The original approved files, links, alt text, layouts and asset SHA-256 baseline stay unchanged. Mobile service card/category thumbnails use the existing 92px CSS width. Credential links continue to open the original public JPEG. Eager hero images receive high fetch priority.

Source tests verify the optimizer's original URL and responsive candidates. The service audit verifies real image loading and original image identity via the optimizer. Performance audit adds a focused four-route option and LCP/resource attribution without relaxing the budgets.

## Acceptance

Rebuild locked; run source/asset checks, the complete 514-job browser matrix and 28-observation performance audit. Review the actual JSON manual findings and screenshots; review remaining performance-budget observations. Repeat the approved-origin audit before commit and deployment. This document reports prior evidence and intended changes, not a new passing result.
