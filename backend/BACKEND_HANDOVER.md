# CodeConnect — Final Backend Handover Document

This document hands over the completed **CodeConnect Spring Boot REST API backend** (`backend/`) for **MySQL 8+ database setup** and **future frontend integration**.

> **Zero External Dependencies:** This backend uses **no external API keys, paid APIs, or cloud services**. Authentication, JWT signing/validation, BCrypt hashing, persistence, and Flyway migrations all run locally.

---

## 1. Backend Architecture

Source root: `backend/src/main/java/com/codeconnect/`

| Package | Responsibility |
|---|---|
| `config/` | `SecurityConfig` (Spring Security, stateless JWT, CORS, BCrypt), `DataSeeder` (env-driven demo accounts & default categories) |
| `controller/` | 13 REST controllers covering Auth, Users, Profile, Snippets, Questions/Answers, Comments, Bookmarks, Discussions, Notifications, Categories, Reports, Admin, and Team Leader |
| `service/` | Business logic, ownership checks, role checks, team-level scoping, notifications, and activity logging |
| `repository/` | 15 Spring Data JPA repositories (including `JpaSpecificationExecutor` for snippet/question search & filters) |
| `entity/` | 15 JPA entities mapped to MySQL tables with foreign keys, unique constraints, indexes, and timestamps |
| `dto/` | Bean-Validation Java records (`AuthDtos`, `SnippetDtos`, `QuestionDtos`, `CollaborationDtos`) |
| `security/` | `JwtService`, `JwtAuthenticationFilter`, `CustomUserDetails`, `CustomUserDetailsService`, `SecurityUtils`, `RestAuthenticationEntryPoint`, `RestAccessDeniedHandler` |
| `exception/` | `GlobalExceptionHandler` (`@RestControllerAdvice`), `ApiError`, and domain exceptions (`400`/`401`/`403`/`404`/`409`/`500`) |
| `mapper/` | `DtoMapper` (entity → DTO conversion; never exposes `passwordHash`) |
| `enums/` | `UserRole`, `UserStatus`, `SnippetStatus`, `QuestionStatus`, `ContentType`, `CategoryType`, `NotificationType`, `ReportStatus` |
| `util/` | `TextUtils` (slug generator and SHA-256 token hashing for revoked JWTs) |

**Stack:** Java 17 target (compatible with Java 17 & Java 21), Spring Boot `3.4.3`, Spring Web, Spring Security, JWT (`jjwt` `0.12.6`), Spring Data JPA/Hibernate, Flyway (`flyway-core` + `flyway-mysql`), MySQL Connector/J, Bean Validation, BCrypt, JUnit 5, Mockito, MockMvc, H2 (test scope only).

---

## 2. Implemented REST APIs

All endpoints except `POST /api/auth/login` and `POST /api/auth/refresh` require:
```http
Authorization: Bearer <accessToken>
```

| Module | Endpoints | Access |
|---|---|---|
| **Auth** | `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` | Public for login/refresh; authenticated otherwise |
| **Users** | `GET /api/users/me`, `PUT /api/users/me`, `GET /api/users`, `GET /api/users/{id}`, `POST /api/users`, `PUT /api/users/{id}`, `PATCH /api/users/{id}/status`, `DELETE /api/users/{id}` | Self for `/me` & own `{id}`; `ADMIN` for management |
| **Profile** | `GET /api/profile`, `PUT /api/profile`, `PATCH /api/profile/notification-preferences` | Authenticated (self) |
| **Snippets** | `GET /api/snippets`, `GET /api/snippets/search`, `GET /api/snippets/{id}`, `POST /api/snippets`, `PUT /api/snippets/{id}`, `DELETE /api/snippets/{id}`, `POST /api/snippets/{id}/comments` | Authenticated; edit/delete restricted to owner or `ADMIN` |
| **Questions & Answers** | `GET /api/questions`, `GET /api/questions/{id}`, `POST /api/questions`, `PUT /api/questions/{id}`, `DELETE /api/questions/{id}`, `GET /api/questions/{id}/answers`, `POST /api/questions/{id}/answers`, `PUT /api/answers/{id}`, `DELETE /api/answers/{id}`, `PATCH /api/questions/{id}/answers/{answerId}/accept`, `PATCH /api/answers/{id}/helpful`, `POST /api/questions/{id}/comments` | Authenticated; edit/delete restricted to owner or `ADMIN`; accept restricted to question author or `ADMIN` |
| **Comments** | `GET /api/comments/{id}`, `DELETE /api/comments/{id}` | Authenticated; delete restricted to owner or `ADMIN` |
| **Bookmarks** | `GET /api/bookmarks`, `POST /api/bookmarks`, `DELETE /api/bookmarks/{id}` | Authenticated (user-scoped) |
| **Discussions** | `GET /api/discussions`, `GET /api/discussions/{id}`, `POST /api/discussions`, `PUT /api/discussions/{id}`, `DELETE /api/discussions/{id}`, `GET /api/discussions/{id}/replies`, `POST /api/discussions/{id}/replies` | Authenticated; edit/delete restricted to owner or `ADMIN` |
| **Notifications** | `GET /api/notifications`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all`, `DELETE /api/notifications` | Recipient only |
| **Categories** | `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/{id}`, `DELETE /api/categories/{id}` | Read: authenticated; write: `ADMIN` only |
| **Reports** | `POST /api/reports` | Authenticated |
| **Admin** | `GET /api/admin/dashboard`, `GET /api/admin/analytics`, `GET /api/admin/reports`, `PATCH /api/admin/reports/{id}`, `GET /api/admin/activity` | `ADMIN` only |
| **Team Leader** | `GET /api/leader/dashboard`, `GET /api/leader/team-members`, `GET /api/leader/contributions`, `GET /api/leader/analytics`, `GET /api/leader/review-queue` | `TEAM_LEADER` only (team-scoped) |

See [API_MAPPING.md](API_MAPPING.md) for the frontend-to-backend operation mapping.

---

## 3. Database Schema & Relationships (MySQL 8+)

Flyway migration: `backend/src/main/resources/db/migration/V1__initial_schema.sql`

Creates **19 tables** using `InnoDB` and `utf8mb4_unicode_ci`:
1. `users` (PK `id`, unique `employee_id`, unique `email`, indexes on `role`, `team`, `status`)
2. `user_skills` (FK → `users.id`, `ON DELETE CASCADE`)
3. `categories` (unique `name`, unique `slug`, index on `type`)
4. `tags` (unique `name`, unique `slug`)
5. `snippets` (FK → `categories.id` `SET NULL`, FK → `users.id` `RESTRICT`)
6. `snippet_tags` (M:N join `snippets` ↔ `tags`, `ON DELETE CASCADE`)
7. `questions` (FK → `users.id` `RESTRICT`)
8. `question_tags` (M:N join `questions` ↔ `tags`, `ON DELETE CASCADE`)
9. `answers` (FK → `questions.id` `CASCADE`, FK → `users.id` `RESTRICT`)
10. `comments` (polymorphic `target_type` + `target_id`, FK → `users.id` `RESTRICT`)
11. `knowledge_articles` (FK → `categories.id` `SET NULL`, FK → `users.id` `RESTRICT`)
12. `bookmarks` (unique `(user_id, target_type, target_id)`, FK → `users.id` `CASCADE`)
13. `discussions` (FK → `users.id` `RESTRICT`)
14. `discussion_tags` (M:N join `discussions` ↔ `tags`, `ON DELETE CASCADE`)
15. `discussion_replies` (FK → `discussions.id` `CASCADE`, FK → `users.id` `RESTRICT`)
16. `notifications` (FK → `users.id` recipient `CASCADE`, FK → `users.id` actor `SET NULL`)
17. `reports` (FK → `users.id` reporter `RESTRICT`, FK → `users.id` reviewer `SET NULL`)
18. `activity_logs` (FK → `users.id` `RESTRICT`)
19. `revoked_tokens` (unique SHA-256 `token_hash`, index on `expires_at` for server-side logout revocation)

---

## 4. MySQL Configuration Required on Teammate's Laptop

1. Install and start **MySQL 8.0+**.
2. Create the database and a dedicated local user (recommended over `root`):
   ```sql
   CREATE DATABASE codeconnect
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;

   CREATE USER 'codeconnect_user'@'localhost' IDENTIFIED BY '<your_strong_password>';
   GRANT ALL PRIVILEGES ON codeconnect.* TO 'codeconnect_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Hibernate is configured with `ddl-auto: validate` in `application.yml` so **Flyway is the single source of truth** for schema creation.

---

## 5. Environment Variables to Configure

Template file: `backend/.env.example` (no real secrets committed).

| Variable | Required | Default / Example | Purpose |
|---|---|---|---|
| `SERVER_PORT` | No | `8080` | HTTP port for Spring Boot |
| `DB_URL` | Yes | `jdbc:mysql://localhost:3306/codeconnect?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` | MySQL JDBC URL |
| `DB_USERNAME` | Yes | `codeconnect_user` | MySQL username |
| `DB_PASSWORD` | Yes | *(set locally)* | MySQL password |
| `JWT_SECRET` | Yes | *(Base64 string ≥ 32 bytes)* | Local HS256 signing key for JWTs |
| `JWT_ACCESS_EXPIRATION_MS` | No | `86400000` (24h) | Access token TTL |
| `JWT_REFRESH_EXPIRATION_MS` | No | `604800000` (7d) | Refresh token TTL |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173` | Allowed frontend origins |
| `SEED_DEMO_DATA` | No | `false` (`true` for dev seed) | Enables `DataSeeder` on startup |
| `DEMO_ADMIN_PASSWORD` | If seeding | *(set locally)* | Seeded password for `admin@codeconnect.com` (BCrypt-hashed) |
| `DEMO_LEADER_PASSWORD` | If seeding | *(set locally)* | Seeded password for `leader@codeconnect.com` (BCrypt-hashed) |
| `DEMO_DEVELOPER_PASSWORD` | If seeding | *(set locally)* | Seeded password for `developer@codeconnect.com` (BCrypt-hashed) |

Generate a secure local `JWT_SECRET` on PowerShell or Bash:
```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```
```bash
openssl rand -base64 48
```

---

## 6. How to Run Flyway Migrations & Start the Backend

Flyway runs **automatically** on Spring Boot startup (`spring.flyway.enabled: true`, `baseline-on-migrate: true`). No separate manual SQL execution is needed after creating the empty `codeconnect` database.

Export your environment variables (or load `.env`), then run from `backend/`:

```powershell
# PowerShell example
$env:DB_URL="jdbc:mysql://localhost:3306/codeconnect?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="codeconnect_user"
$env:DB_PASSWORD="your_local_password"
$env:JWT_SECRET="your_generated_base64_secret"
$env:SEED_DEMO_DATA="true"
$env:DEMO_ADMIN_PASSWORD="your_dev_admin_password"
$env:DEMO_LEADER_PASSWORD="your_dev_leader_password"
$env:DEMO_DEVELOPER_PASSWORD="your_dev_developer_password"

cd backend
mvn spring-boot:run
```

Startup succeeds when you see:
1. Flyway applying `V1__initial_schema.sql` (`Successfully applied 1 migration`).
2. Hibernate schema validation passing against the MySQL tables.
3. Tomcat listening on port `8080`.

---

## 7. How to Test the APIs

### A. Automated Tests (No MySQL Required)
Runs against **H2 in MySQL compatibility mode** (`backend/src/test/resources/application-test.yml`):
```bash
cd backend
mvn test
```

Latest verified automated test status (run on H2 — **not** live MySQL):
- `AuthServiceTest`: **4/4 passed** (0 failures, 0 errors, 0 skipped)
- `SnippetServiceTest`: **2/2 passed** (0 failures, 0 errors, 0 skipped)
- `CodeConnectApiIntegrationTest`: **5/5 passed** (0 failures, 0 errors, 0 skipped)
- **Total: 11/11 passed**, `mvn test package` → `BUILD SUCCESS`

> **Important Distinction:** Automated verification used **H2 (MySQL compatibility mode)**. Live **MySQL 8+ connectivity and Flyway execution on a real MySQL server have NOT been tested** in this environment and should be verified on the teammate's laptop during database setup.

### B. Manual API Testing with Postman
1. Import `backend/postman/CodeConnect_API.postman_collection.json`.
2. Confirm collection variable `baseUrl` is `http://localhost:8080`.
3. Call **Auth → Login** with a seeded account, copy `accessToken` from the response, and paste it into the collection variable `token`.
4. Exercise **Snippets**, **Questions & Answers**, **Admin**, and **Team Leader** endpoints to verify live MySQL persistence and role-based access control.
