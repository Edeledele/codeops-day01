# Day 70 Known Gaps

These are known limitations, not completed features.

1. **In-memory repositories:** User, order, and related repository data are held in memory. Changes are lost when the application process restarts. A persistent database implementation is still required for production.

2. **Redis dependency:** Background notification processing depends on a reachable Redis service. The application and tests can exercise failure handling, but successful production queue processing requires Redis configuration and runtime verification.

3. **Real AI provider:** The real AI integration requires valid provider credentials, a reachable provider endpoint, and a configured model. The fake provider is the safe local default; real-provider operation has not been proven by the clean-clone test.

4. **Email delivery:** The current mailer implementation is a console/development implementation. It does not prove delivery through a real SMTP or transactional email provider.

5. **Demo seed accounts:** Seeded users and orders are development fixtures. They are not production customer accounts, and the shared demo password must never be used for deployed accounts.

## Follow-up work

- Replace in-memory repositories with persistent database-backed implementations.
- Configure and verify Redis in the target deployment environment.
- Validate the real AI integration using provider credentials stored in deployment secrets.
- Configure and test a production email provider.
- Disable or replace development fixtures before production deployment.
