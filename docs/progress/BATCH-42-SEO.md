# Batch 42 — SEO and Discoverability

## Baseline and scope

Evidence exported 21 December 2026, branch `portfolio-v2`, HEAD
`56981bb482dcf728d4461f32911a3d85d5d0135c`; installation requires later Batch 41.3.1 checkpoint `f8a5e1c` or its descendant, with matching exported file hashes.

459 source inventory entries match SHA-256; 120 public assets including 19 CVs;
50 canonical content URLs plus two legacy service aliases; 54 prerender entries
before adding metadata endpoints. 318 screenshot captures reported successful.
Latest reported checkpoint: 970 unit tests in 43 files, build PASS. Batch 41.3.1 credential audit reported 36/36 checks and zero failures.

This batch does not redesign the UI, change professional records, modify
public assets, add a dependency or enable release. The submitted source patch
must still pass local Windows validation; no completed acceptance is asserted.

## Policy decisions

- `PUBLIC_RELEASE_APPROVED` defaults false and is true only when the build-time environment variable `NEXT_PUBLIC_PORTFOLIO_RELEASE_APPROVED=true` is supplied. Production host, origin and explicit mode are independently required.
- `PORTFOLIO_DEPLOYMENT_ENV` is explicit (development, preview, staging, production).
  Only production runtime and production hosting mode, where supplied, can
  use `PORTFOLIO_PRODUCTION_ORIGIN`. A build-time operator must specify the
  exact approved HTTPS origin; never obtain it from request Host headers.
- Without that origin, omit canonical, absolute social image URL, and URL-bearing
  JSON-LD; titles, descriptions and text social metadata remain.
- Keep the existing project indexability flags; all five currently false.
  Approved public research summaries retain their record-level flags.
  Restricted paper previews, privacy, aliases, unknown and unpublished paths are
  not eligible. The privacy choice is conservative and requires owner review.
- The sitemap derives candidates from published catalogues, omits blocked
  routes and is empty while release is locked. No invented last-modified dates.
- robots.txt permits crawlers to read noindex directives; it advertises no
  sitemap while locked. Access restriction must use hosting authentication,
  not robots directives. PDF documents receive an X-Robots-Tag even after release.
- Canonical URLs and social media require an approved production origin.
  Reserved .test simulation is for local verification only.
- Structured data describes the profile/site, published project/research
  descriptions and service information. CreativeWork is not a claim that a
  prototype is completed or a research article published. Existing visible
  breadcrumb labels are retained; no private contact fields are replicated.

## Acceptance gates (pending Windows run)

1. Local HEAD and clean tree match baseline; installer hashes all touched
   original files and keeps an external rollback backup.
2. Source typecheck, lint, format check, full unit test suite and production build.
3. `node scripts/validation/verify-seo.cjs` checks canonical route HTTP responses,
   unique titles/descriptions, metadata, release-lock response headers, strict
   308 alias targets, real 404s, sitemap, robots and 19 CV responses.
4. Synthetic policy unit tests cover approved production without enabling
   public indexing. An optional local reserved-origin build verifies emitted
   canonical, social image URLs and structured data; never deploy that build.
5. Inspect the actual GitHub snapshot diff from prebuild; no Git mutation.

## Release dependencies

Confirm intended production domain and host, content/public CV approval,
project eligibility, intended privacy/paper policy, hosting runtime support and
full security/privacy audit. No search engine submission or deployment until
owner approval. Exact original requirements traceability and detailed
historical audit evidence remain to be recovered in Batch 45.
