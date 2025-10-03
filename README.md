# K12 Learning Backend (Express + MongoDB, JS)

Production-ready scaffold for K-12 learning platform APIs. Tech: Node 20, Express 5, MongoDB (Mongoose), Zod, Firebase Auth (verify), Agenda, GCS, Pino. JavaScript (no TypeScript).

## Quick Start
- Prereqs: Node 20, Docker, Docker Compose
- Copy `.env.example` to `.env` and fill values
- Local (without docker):
  - `npm install`
  - Start Mongo locally or use Atlas
  - `npm run dev`
- Docker Compose:
  - Place your GCP service account JSON at `gcp_service_account.json`
  - `docker-compose up --build`

## ENV
See `.env.example` for all variables. Notes:
- `FIREBASE_PRIVATE_KEY` must escape newlines as `\\n`
- `GOOGLE_APPLICATION_CREDENTIALS` is set by compose to a mounted secret

## Endpoints (sample)
- `GET /health`
- `GET /v1/me`
- Catalog: `GET/POST /v1/subjects`, `GET/POST /v1/modules`, `GET /v1/modules/{id}`
- Assessment: `POST /v1/assessments/start`, `POST /v1/assessments/{sessionId}/answer`, `POST /v1/assessments/{sessionId}/submit`, `GET /v1/assessments/{sessionId}/result`
- Media: `POST /v1/media/uploads`, `GET/DELETE /v1/media/{id}`
- Search: `GET /v1/search`
- Swagger UI at `/docs` (loads `docs/openapi.yaml`)

## Assumptions
- Firebase Authentication is used only to verify ID tokens on backend; client obtains tokens via Firebase SDK.
- Atlas Search index named `default` must be created for `$search` pipelines; otherwise endpoint falls back to regex search.
- Stripe/MoMo/VNPay integrations are not wired in this minimal scaffold; placeholders can be added under `modules/billing`.

## Scripts
- `npm run dev` – start server with watch
- `npm test` – run e2e tests
- `npm run lint` – ESLint
- `npm run format` – Prettier

## Testing
- Jest + Supertest. Tests connect to the running app instance. For authenticated routes, provide a valid Firebase ID token or stub the middleware in tests.

## Roadmap
- Add remaining modules (billing, classes, enrollment, analytics, notify, admin, courses, imports)
- Add rate-limit/idempotency tests and 15+ e2e cases
- Add Stripe/MoMo/VNPay webhooks and queue-based delivery with HMAC

