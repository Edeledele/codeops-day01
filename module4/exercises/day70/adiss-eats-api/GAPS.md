# Known Gaps

These are known limitations, not claims that the application is production-ready.

1. **In-memory repositories:** User, order, dish, and restaurant data are not
   durable database storage. Restarting the process resets runtime changes.
2. **Redis dependency:** BullMQ notification processing requires a reachable
   Redis service. Queue behavior must be verified with Redis running.
3. **External AI dependency:** The real AI provider needs valid external
   credentials and an accessible endpoint. The fake provider is the local default.
4. **Mailer adapter:** The current notification module uses ConsoleMailerService;
   it logs delivery rather than sending real email.
5. **Production hardening:** Demo seed accounts and shared fixture hashes are
   development data. Replace them with secure account provisioning and unique
   credentials before production deployment.
