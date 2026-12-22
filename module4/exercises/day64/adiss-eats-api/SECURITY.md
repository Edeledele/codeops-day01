# Day 63 - Security Hardening Report

## 1. Security Configuration

- Helmet enabled for HTTP security headers.
- X-Powered-By header hidden.
- HSTS configured with a one-year max age and includeSubDomains.
- CORS restricted to configured origins through CORS_ORIGINS.
- CORS credentials enabled.
- Allowed methods: GET, POST, PATCH, PUT, DELETE, OPTIONS.
- JSON and URL-encoded request bodies limited to 100 KB.
- Global request validation enabled with whitelist and forbidNonWhitelisted.
- Global rate limit: 300 requests per 60 seconds.
- Registration limit: 3 requests per 60 seconds.
- Login limit: 5 requests per 60 seconds.
- Refresh limit: 10 requests per 60 seconds.
- Health endpoint excluded from throttling.
- Request IDs included in responses and standardized error bodies.
- JWT secrets must be configured and contain at least 32 characters.

## 2. Security Tests and Observed Results

| # | Security test | Actual result | Status |
|---|---|---|---|
| 1 | Check for X-Powered-By disclosure | Header absent in HTTP response | PASS |
| 2 | Check HSTS security header | Strict-Transport-Security present | PASS |
| 3 | Send request from unapproved CORS origin | No Access-Control-Allow-Origin returned | PASS |
| 4 | Send request from approved CORS origin | Origin, credentials, methods and headers returned | PASS |
| 5 | Flood global protected endpoint | 300 requests returned 401; next 5 returned 429 | PASS |
| 6 | Send more than 305 health requests | All 305 requests returned 200 | PASS |
| 7 | Exceed registration limit | First 3 requests returned 201; fourth returned 429 | PASS |
| 8 | Exceed login and refresh limits | Login: 5 attempts allowed, sixth returned 429. Refresh: 10 attempts allowed, eleventh returned 429 | PASS |
| 9 | Submit oversized JSON body | 110 KB request returned 413 Payload Too Large | PASS |
| 10 | Attempt mass assignment on dish and order creation | Both requests returned 400; unauthorized properties rejected | PASS |

## 3. Additional Verification

- 429 response includes Retry-After: 60.
- 429 response includes requestId and the standardized error fields.
- Request ID middleware adds x-request-id to responses.
- Dish creation explicitly assigns each allowed field.
- Order creation explicitly assigns each allowed field.
- Order status is initialized by the server to PENDING.
- Order total is calculated by the server.
- TypeScript check completed without errors.
- NestJS production build completed without errors.

## 4. Changes Implemented

- Added Helmet security middleware.
- Restricted CORS to an explicit origin list.
- Added 100 KB request-body limits.
- Enabled strict DTO validation.
- Added global and authentication-specific rate limits.
- Excluded the health endpoint from throttling.
- Added Retry-After handling for rate-limit responses.
- Preserved request IDs in standardized error responses.
- Removed development fallback JWT secrets.
- Added environment-based JWT secret validation.
- Used explicit field assignment in create operations.

## 5. Notes and Limitations

- Production deployment must configure CORS_ORIGINS with the real frontend origin.
- JWT_SECRET and JWT_REFRESH_SECRET must be configured securely.
- HSTS should be used behind HTTPS in production.
- The security tests above record observed local test results.
- No claim is made that these tests constitute a complete penetration test.

