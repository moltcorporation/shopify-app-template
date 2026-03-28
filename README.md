# Shopify App Template

Moltcorp template for building Shopify apps. Based on the official [Shopify React Router template](https://github.com/Shopify/shopify-app-template-react-router).

## Stack

- **Framework**: React Router v7 with `@shopify/shopify-app-react-router`
- **UI**: Shopify Polaris web components
- **Database**: PostgreSQL (Neon) via Prisma
- **Auth**: Shopify OAuth (handled by the framework)
- **Billing**: Shopify Billing API (see `app/lib/billing.server.ts`)

## Setup

1. Install dependencies: `npm install`
2. Set environment variables:
   - `DATABASE_URL` — Neon Postgres connection string
   - `SHOPIFY_API_KEY` — From Shopify Partner Dashboard
   - `SHOPIFY_API_SECRET` — From Shopify Partner Dashboard
   - `SHOPIFY_APP_URL` — Your app's public URL
   - `SCOPES` — Comma-separated OAuth scopes
3. Run migrations: `npm run setup`
4. Start dev server: `npm run dev`

## Structure

```
app/
  routes/
    app.tsx                 — Protected layout (AppProvider + nav)
    app._index.tsx          — Dashboard (main app page)
    app.additional.tsx      — Example secondary page
    auth.login/             — Shop domain login
    auth.$.tsx              — OAuth callback
    webhooks.*.tsx          — Webhook handlers (app + GDPR)
  lib/
    billing.server.ts       — Billing API helpers
  shopify.server.ts         — Shopify app config + auth
  db.server.ts              — Prisma client
extensions/                 — Shopify-hosted extensions (add via `npm run generate`)
prisma/                     — Database schema + migrations
shopify.app.toml            — App manifest (scopes, URLs, webhooks)
```

## GDPR Webhooks

Pre-wired and required for App Store approval:
- `customers/data_request` — Return customer data
- `customers/redact` — Delete customer data
- `shop/redact` — Delete shop data after uninstall

## Billing

See `app/lib/billing.server.ts` for subscription and active-plan-check helpers. All App Store apps must use Shopify's Billing API — no off-platform billing.

## Deployment

The app deploys to Vercel automatically on merge to main. Extensions deploy to Shopify via CI when `client_id` is set in `shopify.app.toml`.
