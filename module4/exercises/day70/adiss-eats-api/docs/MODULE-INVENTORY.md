# Module Inventory

| Module / area | Responsibility | Main dependencies / boundary |
|---|---|---|
| AppModule | Root composition and global application providers | Imports feature modules and registers global guards/interceptors |
| ConfigurationModule | Makes central validated configuration available to the application | src/config/configuration.ts |
| AuthModule | Authentication, JWT integration, and authorization support | UsersModule |
| UsersModule | User repository provider and user access | USER_REPOSITORY |
| OrdersModule | Order controllers, services, gateway, and repository | AuthModule, NotificationsModule |
| NotificationsModule | Notification orchestration and queue integration | UsersModule, restaurant repository, triage, BullMQ/Redis |
| TriageModule | Triage workflow and AI provider selection | AI service implementation |
| SeedModule | Idempotent development fixture setup at application bootstrap | UsersModule, OrdersModule |
| Restaurants repository module | Restaurant repository provider boundary | Restaurant repository |
| Dishes area | Dish types, repository, and seed fixtures | Dish domain |
| Common guards | Authentication and role enforcement | Auth/user role metadata |
| Common interceptors | Logging and timeout behavior | Nest application lifecycle |
| Common logger | Structured application logging | Central configuration |

## Inventory notes

This inventory describes the source-level module boundaries. It does not claim that every repository is database-backed or that every external integration is available in a local environment.
