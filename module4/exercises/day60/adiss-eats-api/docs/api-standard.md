# Adiss Eats API Standard

## 1. Naming & Route Audit

All endpoints use plural nouns, lowercase kebab-case segments, no trailing slashes, and no verbs in the URI path.

### Nine-Route Audit

1. `GET /api/v1/orders` — Passes (plural noun, no verb).
2. `GET /api/v1/orders/pending` — Passes (static sub-resource placed above `/:id`).
3. `GET /api/v1/orders/:id` — Passes (plural noun + identifier).
4. `POST /api/v1/orders` — Passes (plural noun; HTTP `POST` conveys creation).
5. `PATCH /api/v1/orders/:id/status` — Passes (sub-resource noun `status`; HTTP `PATCH` conveys partial update).
6. `DELETE /api/v1/orders/:id` — Passes (plural noun + identifier; HTTP `DELETE` conveys removal).
7. `GET /api/v1/restaurants/:id/orders` — Passes (nested collection under parent resource).
8. `GET /api/v1/dishes` — Passes (plural noun, no verb).
9. `POST /api/v1/dishes` — Passes (plural noun; HTTP `POST` conveys creation).

All nine routes already conform to the naming rules; no renames were required.

## 2. Versioning

- **Strategy**: URI versioning (`VersioningType.URI`) with `defaultVersion: '1'` and global prefix `api`.
- **Base path**: `/api/v1/...`
- **Unversioned paths**: Requests to unversioned `/api/...` paths return `404 Not Found`.

## 3. HTTP Methods & Idempotency

- `GET`: Safe and idempotent; never mutates state.
- `POST`: Creates a resource, returns `201 Created`, and sets the `Location` header to `/api/v1/<resource>/<id>`.
- `PATCH`: Partially updates a resource (e.g., `PATCH /api/v1/orders/:id/status`).
- `DELETE`: Idempotent; returns `204 No Content` with an empty body on both the first call and subsequent calls.

## 4. Response Shapes

Every collection endpoint returns a `Page<T>` envelope:

```ts
export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
```

Single-resource endpoints return the resource object directly.

## 5. Query Controls

- **Pagination**: `limit` (default `20`, min `1`, max `100`) and `offset` (default `0`, min `0`).
- **Sorting**: `sort` accepts a field name with an optional leading `-` for descending order (e.g., `sort=-totalSantim`, default `id`).
- **Multi-value filters**: Comma-separated values (e.g., `?status=PENDING,CONFIRMED&area=Bole,Gerji`).
- **Field projection**: `?fields=id,customerName,status` shrinks each item in the collection response to only the requested fields.
- **Reserved query parameter names**: `limit`, `offset`, `sort`, `fields` are reserved for collection controls and must not be used as resource filter names.

## 6. Status Codes

- `200 OK`: Successful `GET` or `PATCH`.
- `201 Created`: Successful `POST` with `Location` header.
- `204 No Content`: Successful idempotent `DELETE` with no response body.
- `400 Bad Request`: Validation failure (DTOs, query params, or `ParseIntPipe`).
- `404 Not Found`: Missing resource or unversioned path.
