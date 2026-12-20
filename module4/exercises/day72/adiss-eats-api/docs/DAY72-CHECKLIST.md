# Day 72 Completion Checklist

## API and domain requirements

- [x] Centralize order status transitions in TRANSITIONS.
- [x] Cover all 25 order status pairs with table-driven tests.
- [x] Capture catalogue dish prices when creating an order.
- [x] Enforce that all order dishes belong to the selected restaurant.
- [x] Add GET /restaurants/:id/dishes.
- [x] Add PATCH /dishes/:id with DishPolicy authorization.
- [x] Add POST /auth/logout.
- [x] Return Page<T> from collection endpoints, including dishes.
- [x] Use unit-specific names for monetary values.

## Verification

- [x] TypeScript check: npx tsc --noEmit
- [x] Automated tests: 8 suites passed, 58 tests passed.
- [x] NestJS production build: npm run build.
- [x] Review monetary field names.
- [x] Review implementation routes.
- [x] Verify item-based Git commits.

## Git evidence

Nine Day72 implementation commits are present in the branch history.
The latest implementation commit is:

61d5904 refactor(day72): name delivery fees in santim

## Notes

The notification failure-path test intentionally simulates Redis
unavailability. It passes and does not indicate a test-suite failure.

The original six-row priority plan should be checked against the
assignment source before claiming exact row-by-row completion.
