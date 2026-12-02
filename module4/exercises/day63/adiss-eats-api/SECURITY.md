# Security Audit & Hardening (`SECURITY.md`)

| # | Attack | Observed Result | Change Made |
|---|--------|-----------------|-------------|
| 1 | **Header Fingerprinting (`X-Powered-By`)** | Response leaked `X-Powered-By: Express`. | Installed `helmet` in `src/main.ts`; `X-Powered-By` is stripped on every response. |
| 2 | **Missing HSTS Header** | `Strict-Transport-Security` header was absent. | Configured `helmet({ hsts: { maxAge: 31536000, includeSubDomains: true } })` in `src/main.ts`. |
| 3 | **Cross-Origin Request from Untrusted Origin** | Wildcard CORS allowed arbitrary origins. | Restricted `app.enableCors()` to `CORS_ORIGINS` env list with `credentials: true` and explicit `methods`. |
| 4 | **Brute-Force Login / Register / Refresh** | Unlimited auth attempts allowed. | Added `ThrottlerModule` (300/min global) and `@Throttle({ default: { limit: 5, ttl: 60000 } })` on `/auth/register`, `/auth/login`, `/auth/refresh`. |
| 5 | **Health Check Throttling** | Monitoring polls could be rate-limited. | Added `@SkipThrottle()` to `AppController.getHello()`. |
| 6 | **429 Error Shape & `Retry-After`** | `429` lacked `Retry-After` and `requestId`. | Updated `AllExceptionsFilter` to catch `ThrottlerException`, set `Retry-After: 60`, and return Day 58's error shape with `requestId`. |
| 7 | **Oversized JSON / Form Payload** | Large request bodies could exhaust memory. | Added `json({ limit: '100kb' })` and `urlencoded({ extended: true, limit: '100kb' })` in `src/main.ts`. |
| 8 | **Mass Assignment / Unknown Fields** | Extra properties were silently stripped. | Enabled `forbidNonWhitelisted: true` in `ValidationPipe` and verified explicit field assignment in every `create()`. |
| 9 | **JWT Algorithm Confusion (`alg: none`)** | Unpinned JWT verification risks algorithm downgrade. | Pinned `algorithms: ['HS256']` in `JwtStrategy` and `AuthService`. |
| 10 | **Cross-Tenant Order Access (IDOR)** | Customers could read or cancel other customers' orders. | Enforced `OrderPolicy` + `OrderPolicyGuard` on member routes and `findAllForUser()` on `GET /api/v1/orders`. |
