## API documentation

In development and other non-production environments, Swagger UI is available at:

`http://localhost:3000/docs`

The OpenAPI specification is generated at application startup and written to
`openapi.json` in the project root. Swagger is disabled when `NODE_ENV=production`.