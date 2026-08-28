# DigitalBee Slides

Private, viewer-only DigitalBee presentation library.

```bash
pnpm --filter digitalbee-slides dev
pnpm --filter digitalbee-slides build
pnpm --filter digitalbee-slides run db:migrate:preview
pnpm --filter digitalbee-slides run deploy:staging
pnpm --filter digitalbee-slides run db:migrate:production
pnpm --filter digitalbee-slides run deploy
```

Folder metadata is stored in separate preview and production D1 databases. Migrations seed only
missing records, so later shared folder changes are preserved. Deployment commands obtain Cloudflare
credentials from the repository-linked Doppler configuration.
