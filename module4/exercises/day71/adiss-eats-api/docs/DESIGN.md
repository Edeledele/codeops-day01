# Day 71 — Adiss Eats System Design

## 1. Purpose and Scope

### 1.1 Purpose

The purpose of the Adiss Eats API is to provide a versioned backend API for a restaurant food-ordering system. It supports user authentication, role-based access, restaurant orders, dish management, order-status changes, image uploads, support-message triage, and order-related notifications. The application is organized into NestJS modules with defined responsibilities, centralized configuration, shared infrastructure, and repository abstractions. Its API follows the conventions documented in `docs/api-standard.md`, including URI versioning, pagination, HTTP methods, and response status codes.

### 1.2 Out of Scope

This design does not claim to provide production-ready persistent storage, fully operational production notifications, real AI-provider integration, or production email delivery. The current repositories use in-memory storage, and some external services use development implementations. Production deployment, real payment processing, and a complete customer-facing frontend are outside the scope of this Day 71 architecture document.

---

## 2. Data Model, Invariants, and Status Machine

### 2.1 Conceptual ER Diagram

The following diagram describes the logical relationships represented by the application. It does not imply that database foreign keys or persistent relational database tables have been implemented.

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    RESTAURANT ||--o{ ORDER : receives
    RESTAURANT ||--o{ DISH : offers
    ORDER ||--|{ ORDER_LINE : contains

    USER {
        int id
        string email
        string role
    }

    RESTAURANT {
        int id
    }

    DISH {
        int id
        int restaurantId
        string name
        int priceSantim
    }

    ORDER {
        int id
        int customerId
        int restaurantId
        string status
        int totalSantim
    }

    ORDER_LINE {
        int id
        int dishId
        string name
        int priceSantim
        int quantity
    }
```

**Model notes:**

- A user places an order.
- An order belongs to a restaurant.
- A restaurant offers dishes.
- An order contains one or more order lines.
- Order lines preserve dish-related information, including a name and unit price.
- `priceSantim` and `totalSantim` represent monetary values in Ethiopian santim.
- The diagram is conceptual. The current repositories are in-memory implementations, not relational database persistence.

### 2.2 Invariants and Enforcement Points

| Invariant | Enforcement point | Current status |
|---|---|---|
| An order must have at least one line. | `OrdersService.create()` | Enforced |
| The restaurant ID must be positive. | `OrdersService.create()` | Enforced |
| Every order line must have a positive dish ID. | `OrdersService.create()` | Enforced |
| The authenticated user is the order customer. | `OrdersService.create()` | Enforced |
| A new order starts with `PENDING`. | `OrdersService.create()` | Enforced |
| The order total is calculated from line prices and quantities. | `OrdersService.create()` | Enforced; prices come from the request DTO |
| Every dish in an order must belong to the selected restaurant. | No demonstrated check in the inspected order creation service | Not yet enforced |
| Dish prices must come from the current restaurant catalogue. | No demonstrated catalogue-price lookup during order creation | Not yet enforced |
| Invalid order-status transitions must be rejected. | `OrdersService.updateStatus()` | Enforced |
| A missing dish must return a not-found response. | `DishesService.findOne()` | Enforced |
| A dish must reference an existing restaurant when created. | `DishesService.create()` | Enforced through restaurant lookup |
| Order and dish data must survive application restarts. | In-memory repositories use `Map` storage | Not yet enforced |

### 2.3 Order Status Machine

The order status transition rules are defined by `ALLOWED_TRANSITIONS` in `orders.service.ts`.

| Current status | Allowed next status |
|---|---|
| PENDING | CONFIRMED, CANCELLED |
| CONFIRMED | PREPARING, CANCELLED |
| PREPARING | DELIVERED, CANCELLED |
| DELIVERED | None |
| CANCELLED | None |

The service checks allowed transitions before updating an order. An invalid transition results in a conflict response.

`DELIVERED` and `CANCELLED` are terminal states. No further transition is allowed from either terminal state under the current transition rules.

---

## 3. API Route Inventory and Standards Compliance

All routes use the global `/api` prefix. The application uses URI versioning with version `v1`, making the versioned API base path `/api/v1`.

The following table lists the 22 routes identified in the inspected controllers.

| Method | Full route | Purpose | Expected response | Standards compliance |
|---|---|---|---|---|
| GET | `/api/v1` | Health check | 200; 500 for unexpected errors | Additional |
| POST | `/api/v1/auth/register` | Register a user | Successful registration response | Additional |
| POST | `/api/v1/auth/login` | Authenticate a user | Successful authentication response | Additional |
| POST | `/api/v1/auth/refresh` | Refresh authentication credentials | Successful refresh response | Additional |
| GET | `/api/v1/auth/me` | Retrieve current user information | 200 | Additional |
| GET | `/api/v1/orders` | Retrieve orders | 200, `Page<Order>` | Conforms |
| GET | `/api/v1/orders/pending` | Retrieve pending orders | 200, pending orders | Additional; pagination to verify |
| GET | `/api/v1/orders/slow` | Test slow-operation behavior | Advertised 408 response; runtime to verify | Additional |
| GET | `/api/v1/orders/:id` | Retrieve one order | 200; 404 if missing | Conforms |
| POST | `/api/v1/orders` | Create an order | 201 with `Location` header | Conforms |
| PATCH | `/api/v1/orders/:id/status` | Update order status | 200, updated order | Conforms |
| DELETE | `/api/v1/orders/:id` | Delete or cancel an order | 204, empty body | Conforms |
| GET | `/api/v1/restaurants/:id/orders` | Retrieve restaurant orders | 200, paginated collection | Conforms |
| GET | `/api/v1/dishes` | Retrieve dishes | 200, dish collection | Partial; pagination to verify |
| GET | `/api/v1/dishes/:id` | Retrieve one dish | 200; 404 if missing | Additional |
| POST | `/api/v1/dishes` | Create a dish | 201 with `Location` header | Conforms |
| GET | `/api/v1/performance/blocking` | Measure main-thread work | 200; 400 for invalid duration | Additional |
| GET | `/api/v1/performance/worker` | Measure worker-thread work | 200; 400 for invalid duration | Additional |
| POST | `/api/v1/restaurants/:id/image` | Upload restaurant image | 201 by default; validation errors possible | Additional |
| POST | `/api/v1/dishes/:id/image` | Upload dish image | 201 by default; validation errors possible | Additional |
| POST | `/api/v1/support-messages` | Submit a support message | 201, accepted message response | Additional |
| GET | `/api/v1/support-messages/:id` | Retrieve triage result | 200; 404 if missing | Additional |

### 3.1 Standards Review

The nine routes defined in `docs/api-standard.md` are present in the inspected controllers. The remaining thirteen routes are additional application endpoints.

The following differences and missing endpoints were identified:

1. `GET /api/v1/dishes` does not yet demonstrate the required `Page<Dish>` response.
2. `GET /api/v1/orders/pending` requires pagination verification.
3. The inspected authentication controller does not contain `POST /api/v1/auth/logout`.
4. The inspected restaurant controller does not contain `GET /api/v1/restaurants/:id/dishes`.
5. The inspected dishes controller does not contain `PATCH /api/v1/dishes/:id`.

### 3.2 Common API Conventions

- URI versioning uses `/api/v1`.
- Collection responses use `Page<T>` with `items`, `total`, `limit`, and `offset`.
- Default pagination limit is 20, minimum 1, maximum 100.
- Default offset is 0.
- Successful creation returns HTTP 201 and a `Location` header.
- Successful deletion returns HTTP 204 with an empty body.
- Validation failures use HTTP 400.
- Missing resources use HTTP 404.

The inventory is based on controller declarations. Response details not verified through endpoint execution are recorded as expected behavior.

---

## 4. Application Architecture and Module Graph

### 4.1 Four-Layer Architecture

The application can be understood through four logical layers:

```mermaid
flowchart TB
    A["Presentation Layer<br/>Controllers, DTOs, Pipes"]
    B["Application Layer<br/>Services and Use Cases"]
    C["Domain Layer<br/>Entities, Types, Policies, Business Rules"]
    D["Infrastructure Layer<br/>Repositories, Queue, Redis, External Providers"]

    A --> B
    B --> C
    B --> D
    D --> C
```

**Layer responsibilities:**

1. **Presentation layer:** Receives HTTP requests, handles routes, validates incoming data, and returns responses.
2. **Application layer:** Coordinates operations through services and application workflows.
3. **Domain layer:** Contains application types, business rules, status transitions, and policy decisions.
4. **Infrastructure layer:** Provides repository implementations, queue processing, Redis integration, and external service adapters.

The diagram represents logical responsibilities rather than a claim that every module is implemented as a strict four-layer package.

### 4.2 Day 71 Module Graph

The following graph represents the module relationships recorded in the Day 71 module inventory and reference diagram.

```mermaid
flowchart TD
    A[AppModule]
    C[ConfigurationModule]
    S[SeedModule]
    AU[AuthModule]
    U[UsersModule]
    O[OrdersModule]
    N[NotificationsModule]
    T[TriageModule]
    R[Restaurant Repository Module]
    D[Dishes]

    A --> C
    A --> AU
    A --> U
    A --> O
    A --> N
    A --> T
    A --> S
    S --> U
    S --> O
    AU --> U
    O --> AU
    O --> N
    N --> U
    N --> R
    N --> T
```

**Module responsibilities:**

| Module or area | Responsibility |
|---|---|
| AppModule | Root application composition and global providers |
| ConfigurationModule | Centralized and validated application configuration |
| AuthModule | Authentication and related application authorization |
| UsersModule | User data and repository provider |
| OrdersModule | Order controllers, services, gateway, and repository |
| NotificationsModule | Notification orchestration and queue integration |
| TriageModule | Support-message triage workflow |
| SeedModule | Development fixtures and initial sample data |
| Restaurant Repository Module | Restaurant repository provider boundary |
| Dishes area | Dish types, repository, and seed fixtures |
| Common | Shared guards, interceptors, decorators, and logging infrastructure |

The module graph follows `docs/module-graph-reference.mmd`. Dishes is represented as a separate area without an explicit dependency edge in the supplied reference graph. The graph documents the stated module relationships and does not imply additional dependencies.

---

## 5. Cross-Cutting Architectural Concerns

The following eight concerns apply across multiple parts of the application.

| No. | Concern | Architectural responsibility | Evidence or implementation area |
|---|---|---|---|
| 1 | Configuration | Centralize environment-based application configuration. | ConfigurationModule |
| 2 | API versioning | Keep the API under a consistent URI version. | Global prefix and URI versioning |
| 3 | Validation | Validate incoming request data before application operations. | DTOs and validation pipes |
| 4 | Error handling | Return consistent HTTP error responses for failed operations. | NestJS exceptions and controllers |
| 5 | Pagination | Use a consistent collection response contract. | `Page<T>` and order query handling |
| 6 | Logging | Record relevant application operations and events. | Application logging and event handlers |
| 7 | Events and notifications | Coordinate order-related events and background notification work. | OrdersService, OrdersGateway, NotificationsService |
| 8 | Repository abstraction | Separate application operations from storage implementations. | Order and dish repository interfaces |

These concerns provide consistency across modules. Their production readiness depends on the concrete implementations and runtime infrastructure.

---

## 6. Architecture Decision Records

The following records summarize important architectural decisions reflected in the Day 71 design.

### ADR-001: Use NestJS Modules for Application Organization

**Decision:** Organize application capabilities into separate NestJS modules.

**Reason:** Modules give related controllers, services, and providers clear ownership and make dependencies easier to understand.

**Consequence:** Module boundaries must be maintained as the application grows. New dependencies should be reflected in the module graph.

### ADR-002: Use URI-Based API Versioning

**Decision:** Use URI versioning with the `/api/v1` path.

**Reason:** Explicit API versions make the API contract visible to clients and allow future versions to evolve separately.

**Consequence:** Clients must use the versioned routes. Route documentation and endpoint tests must use the same version prefix.

### ADR-003: Use Repository Interfaces

**Decision:** Separate repository contracts from their concrete implementations.

**Reason:** Services should depend on repository behavior rather than directly depending on a specific storage mechanism.

**Consequence:** In-memory repositories are useful for the current development implementation, but persistent storage still requires a suitable repository implementation.

### ADR-004: Use an Explicit Order Status Transition Map

**Decision:** Define allowed order-status transitions in a central transition map.

**Reason:** A single source of truth makes the order lifecycle easier to inspect and maintain.

**Consequence:** Any new status or transition must be reflected in the transition map and its related documentation and tests.

### ADR-005: Use Background Processing for Notifications

**Decision:** Use a queue-based notification workflow rather than making notification delivery part of the main order request.

**Reason:** Background processing separates order operations from slower notification work.

**Consequence:** Queue availability, worker execution, retries, and external notification providers must be operationally maintained. A successful queue submission does not by itself prove successful delivery.

---

## 7. Days 72–74: Implementation Divergence Register

This section records differences between the current Day 71 design and the implementation requirements planned for Days 72, 73, and 74. A requirement is not marked complete unless there is evidence from the code, tests, documentation, or runtime behavior.

### 7.1 Day 72 — API and Domain Changes

| Requirement or expected change | Current evidence or baseline | Planned verification |
|---|---|---|
| Add `GET /restaurants/:id/dishes` | No matching route found in the inspected restaurant controller | Confirm route, response, and tests |
| Add `PATCH /dishes/:id` with a DishPolicy | No matching patch route found in the inspected dishes controller | Confirm policy, guard, and tests |
| Add `POST /auth/logout` | No logout route found in the inspected authentication controller | Confirm endpoint and session behavior |
| Capture catalogue unit prices at order creation | Order creation uses prices supplied in the request DTO | Verify catalogue lookup and price snapshot |
| Enforce that order dishes belong to the selected restaurant | No demonstrated same-restaurant check in the inspected order creation service | Verify restaurant ownership validation |
| Use one transition map | `ALLOWED_TRANSITIONS` exists in `orders.service.ts` | Keep one source of truth |
| Test all 25 status pairs | Complete table-driven 25-pair test evidence not established | Verify all status pairs |
| Return `Page<T>` for every collection | Orders use pagination; dishes return a dish collection | Verify every collection endpoint |
| Use unit-specific money field names | `priceSantim` and `totalSantim` appear in the inspected code | Preserve unit-specific naming |
| Complete item-based commits and end-of-day checklist | Completion evidence not established | Verify commit history and checklist |

### 7.2 Day 73 — Integration and Verification Changes

| Requirement or expected change | Current evidence or baseline | Planned verification |
|---|---|---|
| Complete route-by-role authorization matrix | Full matrix execution results not established | Verify each route and role combination |
| Add further policy-related collection coverage | Test evidence not established | Verify policy behavior and tests |
| Complete security documentation and review | Completion evidence not established | Review security documentation |
| Emit an order update event | `OrdersService` emits `order.updated` | Verify event payload and behavior |
| Deliver order updates through the gateway | `OrdersGateway` listens for `order.updated` | Verify gateway delivery |
| Connect order updates to a queue listener | A listener for `order.updated` was not demonstrated | Verify event-to-queue integration |
| Push dish updates to restaurant-specific rooms | No `dish.updated` event was found in the inspected source | Verify event and room targeting |
| Rewrite GAPS.md with reasons | Existing GAPS.md records known infrastructure gaps | Review and update explanations |
| Verify a clean clone | Completion evidence not established | Run clean setup, build, and tests |

### 7.3 Day 74 — Documentation and Demonstration Changes

| Requirement or expected change | Current evidence or baseline | Planned verification |
|---|---|---|
| Tag every route and provide examples and failure responses | Complete endpoint documentation not verified | Verify complete route documentation |
| Generate and commit OpenAPI specification | `openapi.json` was modified in the inspected Git status | Verify generated specification and commit |
| Re-import OpenAPI into the API collection | Re-import evidence not established | Verify imported collection |
| Trace an order through logs and a completed background job | End-to-end correlation evidence not established | Perform and document the trace |
| Have a classmate follow README instructions and pass the suite | Independent walkthrough evidence not established | Record walkthrough results |
| Keep Section 7 empty after all divergences are resolved | Divergences remain in this register | Clear only after resolution |
| Verify GAPS.md and other documentation remain accurate | Existing GAPS.md contains known infrastructure gaps | Perform final documentation review |
| Complete and rehearse the eight-step demo | `demo.md` was not found in the inspected project directory | Verify demo document and rehearsal |

### 7.4 Known Infrastructure Gaps

The Day 70 audit records the following infrastructure limitations that remain relevant to the inherited project baseline:

1. **In-memory repositories:** Current user, order, and related repository implementations do not provide persistent production storage.
2. **Redis dependency:** Background notification processing requires reachable Redis infrastructure.
3. **AI provider:** A real provider requires valid credentials, an accessible endpoint, and a configured model. The local fake provider does not prove production integration.
4. **Email delivery:** The current development mailer does not establish successful delivery through a production email provider.
5. **Development seed accounts:** Sample accounts are development fixtures and must not be treated as production identities.

These gaps must be resolved or explicitly accepted before the application can be considered production-ready.

### 7.5 Final Design Status

This document describes the Day 71 Adiss Eats architecture and records the implementation divergences identified for the upcoming Days 72, 73, and 74.

Items marked **Needs verification**, **Not demonstrated**, or **Not yet confirmed** remain open. Each divergence must be resolved or supported by implementation and verification evidence before it can be marked complete.