# Module Inventory

| Module | Location | Responsibility |
|---|---|---|
| Configuration | `src/config` | Loads and validates environment settings once. |
| Authentication | `src/auth` | Login, JWT strategy, and token secrets. |
| Users | `src/users` | User types and user repository. |
| Orders | `src/orders` | HTTP order controller, service, and gateway. |
| Order domain | `src/modules/orders` | Order types, repository, and domain service. |
| Dishes | `src/dishes`, `src/modules/dishes` | Dish endpoints, repository, and seed data. |
| Restaurants | `src/restaurants`, `src/modules/restaurants` | Restaurant endpoints and repository. |
| Notifications | `src/notifications` | Notification processing and scheduling. |
| Mailer | `src/mailer` | Notification delivery adapter. |
| Triage | `src/triage` | Support triage and AI classification. |
| Performance | `src/performance` | Performance-related endpoints and services. |
| Seed | `src/seed` | Idempotent startup demo-data seed. |
| Common | `src/common` | Guards, middleware, filters, interceptors, and logging. |

## Dependency overview

The application module composes feature modules. Configuration is centralized.
Authentication and order features use the user and order repositories.
Notifications depend on users, restaurants, and triage. The seed module imports
the user and order modules and inserts deterministic demo records.

See `module-graph-reference.mmd` for a graph to copy onto paper.
