# Production readiness — Batches 42–46

Baseline: Batch 41.3.1 commit f8a5e1c, 970 unit tests reported passing, 36/36 credential geometry checks, 52 content routes (50 distinct, two aliases), 19 public CVs, 211 public skills, 25 canonical services and 69 public GitHub repositories at the last reported snapshot. These results are historical, not tests of the new release build.

## Scope and decisions

- Batch 42: typed route-specific metadata, sitemap and robots endpoints, structured data, environment-gated publication. Project and research review flags are preserved; privacy, restricted paper previews and PDFs remain noindex. Canonical URLs use an explicit trusted origin. Noindex is not access control.
- Batch 43: preserve existing optimized image paths, Next Image AVIF/WebP and responsive layout; explicit image cache minimum and data-saver/2G bypass of optional 3D animation. No image/PDF bytes change. Audit cold desktop and throttled mobile navigation of all 14 primary routes, record transfer bytes, bundle inventory, LCP, CLS and long tasks. Lab LCP above 2.5s is a review item; CLS >0.1 fails. Real-user INP <=200ms and 75th-percentile field CWV cannot be certified locally. Review the largest JS chunks and asset sizes before optimizing further; never remove approved evidence just to meet a budget.
- Batch 44: static-compatible CSP, frame protection, strict referrer and permissions policy, no MIME sniffing and HSTS for confirmed HTTPS production configuration. Inline scripts/styles are deliberately retained for statically rendered Next and existing animations; no unsafe-eval in the production policy. This is a defense-in-depth policy, not a nonce-based CSP or penetration test. Run full and runtime-only npm audits with high-severity gate. Review lower severity notices; never run npm audit fix --force. Verify 120 public assets against previous export hashes, no extra public files, exact 19 CVs, scoped tracked secret/path checks. Review actual PDF text, credentials, metadata, contact information, Git history and repository visibility separately.
- Batch 45: existing source and browser suites, SEO/HTTP validation, asset checks, all-screen full visual validation and performance observations. GitHub Actions uses read-only permissions, pinned actions, locked npm installation, lint, formatting, type checks, unit tests, dependency audit, production build and browser smoke checks. CI does not publish. Owner must inspect screenshots, axe incomplete results, semantic reading order, keyboard/focus and performance warnings; automated scans do not certify WCAG 2.2 AA.
- Batch 46: Vercel is the assumed existing free hosting provider; confirm correct project, branch, domain, plan and Node 26 runtime. No deployment or release flag change during installation. An authenticated project owner must explicitly approve publication. Do not attach private PDFs or private research files.

## Local quality gate

From the project root in Windows PowerShell 5.1, stop any old production server. Ensure the release variables are absent before running unit tests and the locked build:

```powershell
Remove-Item Env:PORTFOLIO_DEPLOYMENT_ENV,Env:PORTFOLIO_PRODUCTION_ORIGIN,Env:NEXT_PUBLIC_PORTFOLIO_RELEASE_APPROVED,Env:PORTFOLIO_RELEASE_TEST_ORIGIN,Env:PORTFOLIO_RELEASE_TEST_BASE -ErrorAction SilentlyContinue
node.exe scripts/validation/verify-public-assets.cjs --self-test
node.exe scripts/validation/verify-public-assets.cjs
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd run test:unit
npm.cmd audit --audit-level=high
npm.cmd audit --omit=dev --audit-level=high
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3000
```

Stop on every nonzero native exit code. In another terminal:

```powershell
node.exe scripts/validation/run-release-checks.cjs --full
```

Evidence is created outside the repository. Full historical visual matrices can take substantial time and disk space. Read every report, including incomplete rules and performance-review entries. An audit error remains a failure; do not skip a browser to manufacture a passing result.

## Approved-origin local build

Only after reviewing the locked build, use the actual verified HTTPS domain. In the local build terminal (not on a public server), set:

```powershell
$env:PORTFOLIO_DEPLOYMENT_ENV = "production"
$env:PORTFOLIO_PRODUCTION_ORIGIN = "https://upetha-laksiluni-portfolio.vercel.app"
$env:NEXT_PUBLIC_PORTFOLIO_RELEASE_APPROVED = "true"
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3000
```

In another terminal set `PORTFOLIO_RELEASE_TEST_ORIGIN` to the exact same origin and run `node.exe scripts/validation/run-release-checks.cjs --approved`. This tests production metadata, exact sitemap membership, HTTP/security headers, PDFs, complete layout audits and lab performance against the local build. Keep it local. Clear the above variables afterwards. Unit tests intentionally expect the default locked state; run them before setting the release values.

## Hosting and publication checklist

1. Confirm correct Vercel project (do not create another project accidentally), Git repository, production branch, domain, Node runtime, free-plan eligibility and deployment protection. Preview deployments should be protected where available and must remain noindex.
2. Review all public content, 19 CVs and five credential previews, employer confidentiality, research classification, accessibility reports, audit findings, social previews and Git history. Noindex does not hide public files. Verify no production deploy is triggered by pushing the development branch; disconnect auto-deploy or change branch configuration if necessary before pushing.
3. Commit reviewed source only. Review the GitHub snapshot changes separately. Push the development branch using ordinary Git, never force-push. Require green CI.
4. Link the existing Vercel project, configure production-only variables `PORTFOLIO_DEPLOYMENT_ENV=production`, `PORTFOLIO_PRODUCTION_ORIGIN=<confirmed HTTPS origin>` and `NEXT_PUBLIC_PORTFOLIO_RELEASE_APPROVED=true` only after explicit publication approval. Never put environment configuration or tokens in Git. Check that Preview does not inherit production mode or approval.
5. Use an inspected production deployment without domain promotion if the host supports it; read its build logs. Do not promote until verified. A protected staged deployment may require owner authentication. Verify correct deployment URL and existing domain in dashboard; do not bypass protection.
6. Promote the explicitly inspected deployment to the confirmed public domain. From the same source checkout/build, set `PORTFOLIO_RELEASE_TEST_BASE` and `PORTFOLIO_RELEASE_TEST_ORIGIN` to the live HTTPS origin and run `node.exe scripts/validation/run-release-checks.cjs --live`. Perform real phone/desktop visual, keyboard, contact email draft and downloads checks. Review headers and HTTPS. If an issue is discovered, restore prior known-good deployment through the host dashboard, or enable the release lock and rebuild; noindex alone does not retract already public/private information.
7. After public verification, create a Google Search Console URL-prefix property for the final domain, complete the provided ownership verification (the exact verification token must come from Search Console), submit /sitemap.xml, inspect the homepage and representative service pages, and monitor indexing and actual field CWV. No guarantee of indexing or rankings.

## Maintenance and source of truth

- Content lives under src/content and typed models under src/types; update records rather than cards. Add approved project/research/service asset files under the existing category directories, use a unique slug, classify publication and evidence truthfully, register content in the corresponding collection, and run the full gates. SEO automatically derives eligible routes from published catalogues.
- When intentionally approving new public assets, generate a proposed SHA-256 inventory separately, review each changed/new/deleted file and contents, update public-asset-baseline.json in the same reviewed commit. Never regenerate the baseline merely to silence a failed integrity check.
- Keep planned skills separate from public acquired/developing skills. Do not publish private reports, original certificate documents or hidden repository data. CV delivery remains the existing 19 approved-location PDFs (actual owner approval required).
- The primary application remains pure CSS/CSS Modules, Next App Router, typed content, reusable components, and existing animation/context architecture. No paid dependency, database, analytics tracker or external form service introduced.
- Store release evidence privately; update the master register with actual exit statuses and commit/deployment identifiers. Repeat gate checks after dependency, route, content or styling updates. Update the pinned workflow actions through reviewed changes.

## Status

Source package prepared; Windows execution, current dependency audit, consolidated browser and performance tests, visual/manual/privacy approval, GitHub CI, hosting configuration and deployment remain pending until evidence is supplied. No production readiness or search visibility claim is made.
