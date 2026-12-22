# Batch 43 - Social sharing metadata hotfix

The production website was reachable, but its Open Graph and Twitter images
were absent in the reported audit. The metadata policy deliberately omits
origin-dependent metadata when a validated production origin is unavailable.

## Changes

- Add the owner-created 1200 x 630 PNG to the approved public asset inventory.
- Select the branded image for the homepage and default/invalid image fallback.
- Keep existing explicit project, research, service and other page imagery.
- Cover locked production, absent origins, preview isolation and image dimensions
  with unit tests and an HTTP validator.
- Leave `policy.ts`, release approval, publication eligibility, security headers
  and all existing public documents unchanged.

## Production environment

Configure the existing Vercel project, production scope only:

- `PORTFOLIO_DEPLOYMENT_ENV=production`
- `PORTFOLIO_PRODUCTION_ORIGIN=https://upetha-laksiluni-portfolio.vercel.app`
- `NEXT_PUBLIC_PORTFOLIO_RELEASE_APPROVED=false`

Use a new production deployment from the reviewed main commit. Do not override
Vercel's system environment or enable indexing as part of this hotfix.

## Acceptance

After source checks and a production-mode, release-locked local build, start the
local server on 127.0.0.1:3000 and run:

```sh
node scripts/validation/verify-social-sharing.cjs --local
```

After deploying, run the same validator with `--live`. It checks 50 canonical
content routes, crawler HTML, same-origin social assets, PNG dimensions/hash,
and the noindex/nofollow policy and empty sitemap. Review actual platform
previews separately because cached previews and platform crawler behaviour
are outside the application's control. Acceptance is pending execution.
