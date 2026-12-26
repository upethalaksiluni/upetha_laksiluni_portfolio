# Batches 44-46 - Public indexing, Search Console and operations

## Scope and prior baseline

The reported main checkpoint is `9d262ef`. Batch 43 passed its live social
audit for 50 canonical routes, four crawler user-agent simulations and 35
social-image paths. Public assets: 121, including 19 CV PDFs.
The Batch 43 validator deliberately requires the release to be locked.

This continuation installs optional Google HTML-tag verification, a separate
locked/approved indexing regression validator and CI coverage for main.
No change is made to public content, the release-policy implementation,
record eligibility, public-asset hashes, or the default release lock.

## Public content and privacy gate

The owner must review the actual deployed content and the complete public
asset inventory. Confirm consent and permission for contact details,
professional claims, CVs, credential excerpts, images and research summaries.
Remove or redact non-public identifiers, addresses, signatures, reference
contact data, confidential documents or unintended files before release.
An HTTP noindex directive is not authentication; public files remain
accessible to anyone with their URL. If content changes, re-review asset
hashes, update the baseline deliberately and rerun the regression.

The current approved sitemap is expected to contain exactly 41 of 50
canonical content routes. Exclude five project-detail pages, three research
paper previews and the privacy page. Keep the two legacy service alias
redirects and 404s out of the sitemap. All 19 CV PDFs retain their response
noindex/nofollow directives. Preview and staging always remain locked.

## Production configuration (Vercel)

Only use the existing Production project and its main production branch.
Use these exact Config environment variables in Production scope:

- PORTFOLIO_DEPLOYMENT_ENV=production
- PORTFOLIO_PRODUCTION_ORIGIN=https://upetha-laksiluni-portfolio.vercel.app
- NEXT_PUBLIC_PORTFOLIO_RELEASE_APPROVED=false until the owner approves indexing
- GOOGLE_SEARCH_CONSOLE_VERIFICATION=the content value of the owner's Google tag

Do not put a real token into the repository or preview environment.
Do not override NODE_ENV or VERCEL_ENV on Vercel. After each environment
change, build and deploy again; verify the intended Git commit and domain.

## Validation and activation

Run source checks in the default locked development environment. The new
validator supports --self-test and four explicit local/live modes.
For local audits, build twice with the real production origin, once with
approval false and once true, using a dummy Google token, then start a
local production server on 127.0.0.1:3000. Set
PORTFOLIO_EXPECTED_GOOGLE_VERIFICATION to the token used at build time and run:

```sh
node scripts/validation/verify-indexing-release.cjs --locked-local
# After rebuilding and restarting with approval true:
node scripts/validation/verify-indexing-release.cjs --approved-local
```

Deploy the verified code while approval remains false. Set the real Google
tag in Production, redeploy, run --locked-live with the expected real token,
and complete URL-prefix ownership verification in Google Search Console.
After privacy review, local validation, CI acceptance and explicit owner
approval, change only the production release approval to true and redeploy.
Run --approved-live. Do not use the Batch 43 locked-only social verifier to
judge an intentionally indexable release. Run the public asset verifier too.

## Search Console

Use the exact HTTPS URL-prefix property (not the vercel.app Domain property).
Keep the verification tag available after ownership is established. After the
approved live audit passes, submit sitemap.xml and inspect the homepage,
about, skills, projects, research, services and resume URLs. Request indexing
only for eligible pages. Record Search Console ownership, sitemap status and
URL inspection evidence separately. Noindex pages are intentionally excluded.
A positive live audit does not mean Google has crawled or indexed any URL.

## Handover and maintenance

Save private release evidence outside Git: source checks, local and live
audit reports, Git SHA, Vercel deployment identity, privacy signoff,
Search Console verification and sitemap submission results. Keep actual
indexing as an ongoing monitoring task, not a completed acceptance gate.
Check Search Console Page indexing, sitemap, Performance, Core Web Vitals,
Security issues and Manual actions. Review dependency audits and public asset
changes periodically and before a release. Retain Git history and the
previous known-good deployment.

If approved live validation fails, do not submit or request indexing.
Set production approval back to false, redeploy, and rerun --locked-live.
For an actual privacy problem remove the exposed content and redeploy;
where appropriate request removal in Search Console. Changing noindex alone
does not immediately remove an already indexed page or protect a public file.

Installation and all acceptance results remain pending owner execution.
