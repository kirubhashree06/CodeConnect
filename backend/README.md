# CodeConnect Backend

Spring Boot REST API backend for the **CodeConnect** internal developer knowledge-sharing and collaboration platform.

## Technology Stack

- **Java 17** (source/target in `pom.xml`, compatible with Java 17 & Java 21)
- **Spring Boot 3.4.3** (Web, Security, Data JPA, Validation)
- **JWT (`jjwt` 0.12.6)** with server-side logout/token revocation (`revoked_tokens`)
- **BCrypt** password hashing
- **MySQL 8+** with **Flyway** schema migrations
- **JUnit 5 + Mockito + Spring Boot Test (MockMvc)** with **H2** (MySQL mode) for isolated automated tests
- **Maven 3.9+**

## Project Structure

```
backend/src/main/java/com/codeconnect/
  config/       SecurityConfig, DataSeeder
  controller/   REST controllers for Auth, Users, Profile, Snippets, Questions, Comments, Bookmarks, Discussions, Notifications, Categories, Tags, Articles, Explore, Reports, Admin, Leader
  dto/          Validated request/response Java records
  entity/       JPA entities matching the relational MySQL schema
  enums/        Role, status, category, notification, and content-type enums
  exception/    GlobalExceptionHandler (@RestControllerAdvice), ApiError, custom exceptions
  mapper/       DtoMapper (entity -> DTO conversion)
  repository/   Spring Data JPA repositories
  security/     JwtService, JwtAuthenticationFilter, CustomUserDetails, SecurityUtils, error handlers
  service/      Business logic layer with ownership and RBAC checks
  util/         Slug and SHA-256 helpers
```

## Prerequisites

- JDK 17 or JDK 21
- Maven 3.9+
- MySQL 8+ (for local development runtime)

## MySQL Setup & Environment Variables

1. Create the MySQL database:
   ```sql
   CREATE DATABASE codeconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Copy `.env.example` to `.env` and populate your local values (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
   Required environment variables:
   - `DB_URL` — JDBC URL for MySQL
   - `DB_USERNAME` / `DB_PASSWORD` — MySQL credentials
   - `JWT_SECRET` — Base64-encoded secret (>= 32 bytes)
   - `CORS_ALLOWED_ORIGINS` — Defaults to `http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173`
   - `SEED_DEMO_DATA=true` with `DEMO_ADMIN_PASSWORD`, `DEMO_LEADER_PASSWORD`, `DEMO_DEVELOPER_PASSWORD` to seed the demo accounts securely via BCrypt.

## Database Migrations

Flyway runs automatically on startup:
- `src/main/resources/db/migration/V1__initial_schema.sql` — creates `users`, `user_skills`, `categories`, `tags`, `snippets`, `snippet_tags`, `questions`, `question_tags`, `answers`, `comments`, `knowledge_articles`, `bookmarks`, `discussions`, `discussion_tags`, `discussion_replies`, `notifications`, `reports`, `activity_logs`, `revoked_tokens`.
- `src/main/resources/db/migration/V2__reactions_table.sql` — creates `user_reactions` for idempotent per-user likes and helpful votes.

## Running the Backend

```bash
cd backend
mvn spring-boot:run
```

## Authentication Header

Include the JWT returned by `POST /api/auth/login` on all protected requests:

```http
Authorization: Bearer <accessToken>
```

## Running Tests & Build

```bash
cd backend
mvn clean test
mvn clean package
```

## Postman Collection

Import [`postman/CodeConnect_API.postman_collection.json`](postman/CodeConnect_API.postman_collection.json) and configure `baseUrl` (`http://localhost:8080`). Call **Auth → Login**, then paste the returned `accessToken` into the `token` variable.

For the complete endpoint inventory and frontend-to-backend mapping, see [`API_MAPPING.md`](API_MAPPING.md).

## Key Recent Endpoints
- **Tags (`/api/tags`):** `GET` (authenticated), `POST` / `PUT /{id}` / `DELETE /{id}` (`ADMIN` only).
- **Knowledge Articles (`/api/articles`):** `GET` (paginated, `?q=`, `?category=`, allowlisted `sortBy`), `GET /{id}`.
- **Unified Explore (`/api/explore`):** `GET ?q=&limit=` (searches published snippets, questions, discussions, and articles; excludes other users' drafts).
- **Profile Password:** `PATCH /api/profile/password` (`currentPassword`, `newPassword` 8–100 chars).
- **Reactions (idempotent toggles returning `{ active, count }`):** `PATCH /api/snippets/{id}/like`, `PATCH /api/questions/{id}/like`, `PATCH /api/discussions/{id}/like`, `PATCH /api/answers/{id}/helpful`.
- **Answer Comments & Reply Deletion:** `POST /api/answers/{id}/comments`, `DELETE /api/discussions/{id}/replies/{replyId}`.
- **Notifications:** `GET /api/notifications?unreadOnly=true`, `GET /api/notifications/unread-count`.
- **Admin Activity Filtering:** `GET /api/admin/activity?userId=&action=&targetType=&startDate=&endDate=&page=0&size=25&sortBy=createdAt&sortDir=desc`.

## Common Errors

- **JWT secret too short**: Ensure `JWT_SECRET` is at least 32 bytes when decoded.
- **401 Unauthorized**: Token missing, expired, or revoked via `/api/auth/logout`.
- **403 Forbidden**: Authenticated user lacks the required role (`ADMIN`, `TEAM_LEADER`) or does not own the resource.
- **MySQL connection refused**: Verify MySQL is running and `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` are exported in your shell.
