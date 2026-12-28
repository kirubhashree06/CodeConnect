# Frontend ↔ Backend API Mapping

This document maps existing frontend operations in `src/context/AuthContext.tsx` and `src/context/AppDataContext.tsx` to the Spring Boot REST API endpoints for the future frontend integration phase.

| Frontend Operation | HTTP Method & Endpoint | Auth / Role |
|---|---|---|
| `login()` | `POST /api/auth/login` | Public |
| `logout()` | `POST /api/auth/logout` | Authenticated |
| Session restore | `GET /api/auth/me` | Authenticated |
| Token refresh | `POST /api/auth/refresh` | Public (refresh token) |
| `updateUser()` (self profile) | `PUT /api/profile` | Authenticated |
| `setNotificationPrefs()` | `PATCH /api/profile/notification-preferences` | Authenticated |
| List/search snippets | `GET /api/snippets` / `GET /api/snippets/search` | Authenticated |
| Get snippet detail | `GET /api/snippets/{id}` | Authenticated |
| `addSnippet()` | `POST /api/snippets` | Authenticated |
| `updateSnippet()` | `PUT /api/snippets/{id}` | Owner or `ADMIN` |
| `deleteSnippet()` | `DELETE /api/snippets/{id}` | Owner or `ADMIN` |
| `addSnippetComment()` | `POST /api/snippets/{id}/comments` | Authenticated |
| List questions | `GET /api/questions` | Authenticated |
| Get question detail | `GET /api/questions/{id}` | Authenticated |
| `addQuestion()` | `POST /api/questions` | Authenticated |
| `updateQuestion()` | `PUT /api/questions/{id}` | Owner or `ADMIN` |
| `deleteQuestion()` | `DELETE /api/questions/{id}` | Owner or `ADMIN` |
| `addQuestionComment()` | `POST /api/questions/{id}/comments` | Authenticated |
| List answers | `GET /api/questions/{id}/answers` | Authenticated |
| `addAnswer()` | `POST /api/questions/{id}/answers` | Authenticated |
| Update/Delete answer | `PUT /api/answers/{id}`, `DELETE /api/answers/{id}` | Owner or `ADMIN` |
| `acceptAnswer()` | `PATCH /api/questions/{id}/answers/{answerId}/accept` | Question owner or `ADMIN` |
| `toggleHelpfulVote()` | `PATCH /api/answers/{id}/helpful` | Authenticated |
| List/add/delete bookmarks | `GET/POST /api/bookmarks`, `DELETE /api/bookmarks/{id}` | Authenticated (user-scoped) |
| List/create/update/delete discussions | `GET/POST /api/discussions`, `GET/PUT/DELETE /api/discussions/{id}` | Authenticated / Owner or `ADMIN` |
| List/add discussion replies | `GET/POST /api/discussions/{id}/replies` | Authenticated |
| List notifications | `GET /api/notifications` | Authenticated (recipient-scoped) |
| `markNotificationRead()` | `PATCH /api/notifications/{id}/read` | Recipient |
| `markAllNotificationsRead()` | `PATCH /api/notifications/read-all` | Recipient |
| `clearNotifications()` | `DELETE /api/notifications` | Recipient |
| `addReport()` | `POST /api/reports` | Authenticated |
| List categories | `GET /api/categories` | Authenticated |
| Manage categories | `POST/PUT/DELETE /api/categories` | `ADMIN` |
| Manage users | `GET/POST /api/users`, `GET/PUT/DELETE /api/users/{id}`, `PATCH /api/users/{id}/status` | `ADMIN` |
| Admin dashboard & analytics | `GET /api/admin/dashboard`, `GET /api/admin/analytics` | `ADMIN` |
| Admin reports & activity | `GET /api/admin/reports`, `PATCH /api/admin/reports/{id}`, `GET /api/admin/activity` | `ADMIN` |
| Team Leader dashboard | `GET /api/leader/dashboard` | `TEAM_LEADER` |
| Team Leader members & contributions | `GET /api/leader/team-members`, `GET /api/leader/contributions` | `TEAM_LEADER` |
| Team Leader analytics & review queue | `GET /api/leader/analytics`, `GET /api/leader/review-queue` | `TEAM_LEADER` |
