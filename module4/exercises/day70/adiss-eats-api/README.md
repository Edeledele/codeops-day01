# Adiss Eats API

A NestJS API for a restaurant ordering and delivery workflow in Addis Ababa.

## Requirements

- Node.js 20 or later
- npm
- Redis for BullMQ notification processing

## Setup

```bash
npm ci
cp .env.example .env
```

Edit `.env` and replace both JWT secret placeholders with different random
strings of at least 32 characters. Do not commit `.env`.

## Run

```bash
npm run start:dev
```

The API listens on the configured PORT (default 3000). The API prefix is
`/api`, and URI versioning defaults to v1. In development, Swagger is available
at `/docs`.

## Configuration

All environment access is centralized in `src/config/configuration.ts`.
The configuration validates the application environment, port numbers,
logging level, AI provider, JWT secrets, and AI settings.

See `.env.example` for the complete variable list.

## Seed data

SeedService runs during application bootstrap. It uses deterministic IDs and
repository save operations so repeated application starts do not create
duplicate demo users or orders.

The seed contains two customers and one account for each of the other roles:
RESTAURANT_OWNER, COURIER, and ADMIN. Five orders cover PENDING, CONFIRMED,
PREPARING, DELIVERED, and CANCELLED.

The repositories are currently in-memory. See GAPS.md before treating this
seed as persistent production data.

## Architecture

- `src/config`: validated centralized configuration.
- `src/auth` and `src/users`: authentication and user repository.
- `src/orders` and `src/modules/orders`: order API and domain logic.
- `src/dishes` and `src/modules/dishes`: dish feature.
- `src/restaurants` and `src/modules/restaurants`: restaurant feature.
- `src/notifications`, `src/mailer`, and `src/triage`: notifications and support.
- `src/common`: shared middleware, guards, filters, interceptors, and logging.
- `src/seed`: repeatable demo-data seed.

See docs/MODULE-INVENTORY.md and docs/module-graph-reference.mmd.

## Application architecture and provider order

AppModule composes configuration and feature modules. Global guards are
registered in this order: throttling, JWT authentication, then role authorization.
Global interceptors are registered after guards: request logging, then timeout.

Request ID middleware is applied through NestModule.configure.

## Commands

```bash
npm run build
npm test -- --runInBand
npm run test:e2e
npm run lint
npm run start:dev
```

## Day 70 deliverables

- Centralized validated configuration.
- Module inventory and graph reference.
- Twelve-row architecture audit.
- Idempotent startup seed.
- Five documented known gaps.
- Clean-clone verification instructions.

## Hand-drawn graph evidence

The assignment requires a hand-drawn module graph photographed by the author.
Use docs/module-graph-reference.mmd as a guide, draw the module boxes and arrows
on paper, photograph the drawing, and save the image as
`docs/module-graph-photo.jpg` before submitting.

## Security

Never commit .env, real API keys, JWT secrets, passwords, or production tokens.
