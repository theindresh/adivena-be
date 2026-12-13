# adivena-be

Backend REST API for **Adivena Baby Essentials** powered by Express, official `mongodb` Node.js driver (MongoDB Atlas), Zod validation, JWT authentication, AES-256-GCM field encryption, Cloudinary media storage, and SendGrid email notifications.

## Setup & Scripts

```bash
npm install
npm run db:init
npm run dev
```

- `npm run db:init` — Creates `$jsonSchema` validators and indexes across all 10 collections in MongoDB and seeds initial categories, settings, and admin account (`admin@adivena.com` / `2027@advena`).
- `npm run start` — Starts the production server on `PORT` (default `5000`).
- `npm run test:coverage` — Runs security, unit, and MongoDB Atlas integration tests (`25/25`).

## Environment Variables

See `.env.example` for all required variables (`MONGODB_URI`, `MONGODB_DB_NAME=adivena`, `CORS_ORIGINS`, `JWT_SECRET`, `ENCRYPTION_KEY`, `GOOGLE_CLIENT_ID`, `CLOUDINARY_*`, `SENDGRID_*`).

## Deployment (Vercel & Render)

- **Vercel (Zero-Config Express):** Exports the Express instance from `src/app.js` (`vercel.json` included, `.vercel` gitignored). Configure the environment variables from `.env.example` (plus `NODE_ENV=production`) in Vercel Project Settings and verify `GET /api/health` returns `{"status":"ok","database":"connected"}`. Note that Vercel Serverless Functions enforce a 4.5 MB request body limit on uploads (`/api/media/upload*`).
- **GitHub Actions CI/CD (`.github/workflows/ci-cd.yml`):** Runs syntax checks, entrypoint verification, offline unit tests, and (when `MONGODB_URI` secret is configured) full MongoDB integration tests on `main` and `staging`. On pushes to `main`, deploys production to Vercel automatically when `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` repository secrets are configured.
- **Render:** Includes `render.yaml` (`healthCheckPath: /api/health`) and `app.set('trust proxy', 1)` for rate limiting behind cloud proxies.
