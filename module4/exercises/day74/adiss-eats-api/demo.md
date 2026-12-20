# Day 74 — Adiss Eats API Demonstration

## Purpose

Demonstrate the API documentation, authentication, order lifecycle,
background processing, and verification workflow.

## Eight-Step Demonstration

### 1. Start the application
- Confirm environment variables are configured.
- Start the API using `PORT=3003 npm run start:dev`.
- Confirm the application starts successfully.

### 2. Open API documentation
- Open `http://localhost:3003/docs`.
- Show the documented API endpoints.
- Demonstrate the available request and response schemas.

### 3. Show the OpenAPI specification
- Open the generated `openapi.json`.
- Explain that the specification describes the API contract.
- Show the API version and documented paths.

### 4. Import the API into Postman
- Import `openapi.json` into Postman.
- Show the generated requests.
- Open the existing Day 69 collection and explain its authentication and test requests.

### 5. Authenticate
- Run the customer login request.
- Show the returned access token.
- Demonstrate an authenticated API request.

### 6. Create and trace an order
- Submit a valid order request.
- Capture its order ID and correlation/request ID.
- Follow the corresponding application logs.
- Show the order event and its processing path.

### 7. Demonstrate background processing
- Submit a support message or trigger the relevant background job.
- Follow its correlation ID through the logs.
- Show successful completion when the queue infrastructure is available.
- If Redis is unavailable, demonstrate and explain the recorded limitation honestly.

### 8. Run verification and summarize
- Run `npm run build`.
- Run `npm test -- --runInBand`.
- Show the results.
- Summarize the known infrastructure gaps in `GAPS.md`.

## Rehearsal Checklist

- [ ] First rehearsal completed.
- [ ] Second rehearsal completed in under 10 minutes.
- [ ] API starts successfully.
- [ ] Swagger documentation opens.
- [ ] OpenAPI specification is available.
- [ ] Postman import is demonstrated.
- [ ] Authentication is demonstrated.
- [ ] Order correlation ID is traced.
- [ ] Background processing result is shown.
- [ ] Build and tests are demonstrated.

## Demonstration Integrity

Do not claim successful Redis processing, email delivery, persistent
database storage, or external AI integration unless each has been
verified in the demonstration environment.
