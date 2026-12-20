# Adiss Eats API

NestJS API for the Adiss Eats application. The codebase includes authentication,
role-based access, restaurant and order workflows, notifications, triage, and
development seed fixtures.

## Requirements

- Node.js version supported by the project dependencies
- npm
- Redis for successful background queue processing
- A configured environment file

## Clean setup

```bash
npm ci
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Edit `.env` and set two different random JWT secrets, each at least 32 characters.
Never commit `.env` or real credentials.

## Configuration

| Variable | Purpose | Default / requirement |
|---|---|---|
| NODE_ENV | Runtime environment | development |
| PORT | HTTP listening port | 3000 |
| CORS_ORIGINS | Comma-separated allowed origins | Local development origins |
| JWT_SECRET | Access-token signing secret | Required, at least 32 characters |
| JWT_REFRESH_SECRET | Refresh-token signing secret | Required, at least 32 characters |
| REDIS_HOST | Redis hostname | 127.0.0.1 |
| REDIS_PORT | Redis port | 6379 |
| LOG_LEVEL | Logging verbosity | info |
| APP_URL | Frontend/application URL used in templates | http://localhost:3000 |
| AI_PROVIDER | AI implementation selector | fake |
| AI_API_KEY | Real AI provider key | Empty unless real provider is used |
| AI_API_URL | Real AI provider endpoint | Empty unless real provider is used |
| AI_MODEL | Real AI model name | Empty unless real provider is used |
| AI_MAX_TOKENS | Maximum AI response tokens | 300; capped at 300 |

Configuration is loaded and validated in `src/config/configuration.ts`.
Application code should read the exported configuration object rather than
accessing `process.env` directly.

## Development commands

```bash
npm run start:dev
npm run build
npm test -- --runInBand
npm run lint
npm run start:prod
```

## Architecture

- `src/config`: central validated configuration.
- `src/auth`: authentication and JWT support.
- `src/users`: user repository and role data.
- `src/orders` and `src/modules/orders`: order API and domain repository.
- `src/notifications`: notification service and queue integration.
- `src/triage`: triage and AI provider implementation.
- `src/seed`: development fixtures loaded at application bootstrap.
- `src/common`: shared guards, interceptors, and logging.

See [Module Inventory](docs/MODULE-INVENTORY.md) and
[Module Graph Reference](docs/module-graph-reference.mmd).

## Development seed

The seed service creates or updates two customer accounts and one account for
each additional role: RESTAURANT_OWNER, COURIER, and ADMIN. It creates one order
for each supported status: PENDING, CONFIRMED, PREPARING, DELIVERED, and
CANCELLED.

The fixtures are development-only. The demo password is
`Day70-Demo-Only-ChangeMe!`; change or disable these fixtures before any
deployment. The current repositories are in-memory, so seed data is recreated
when the application starts and application changes do not persist across
restarts.

## API documentation

In development and other non-production environments, Swagger UI is available at:

`http://localhost:3003/docs`

The OpenAPI specification is generated at application startup and written to
`openapi.json` in the project root. Swagger is disabled when `NODE_ENV=production`.

## Clean-clone verification

From a fresh clone:

```bash
npm ci
cp .env.example .env
```

Set valid local JWT secrets in `.env`, then run:

```bash
npm run build
npm test -- --runInBand
```

A successful build and test run verifies compilation and the automated test
suite. It does not prove live Redis, SMTP, external AI, or persistent database
integrations are available.

## Known gaps

See [GAPS.md](GAPS.md) for the five known limitations and follow-up work.
