# Frontend ↔ Backend API Mapping

This document maps existing frontend operations in `src/context/AuthContext.tsx` and `src/context/AppDataContext.tsx` to the Spring Boot REST API endpoints implemented on `main`.

All endpoints except `POST /api/auth/login` and `POST /api/auth/refresh` require:
```http
Authorization: Bearer <accessToken>
```

| Frontend Operation / Module | HTTP Method & Endpoint | Auth / Role |
|---|---|---|
| `login()` | `POST /api/auth/login` | Public |
| Token refresh | `POST /api/auth/refresh` | Public (refresh token) |
| `logout()` | `POST /api/auth/logout` | Authenticated |
| Session restore | `GET /api/auth/me` | Authenticated |
| Get/update own profile | `GET /api/profile`, `PUT /api/profile` | Authenticated (self) |
| `setNotificationPrefs()` | `PATCH /api/profile/notification-preferences` | Authenticated (self) |
| Change own password | `PATCH /api/profile/password` | Authenticated (self) |
| Explore / global search | `GET /api/explore?q=&limit=` | Authenticated (excludes other users' drafts) |
| List/search knowledge articles | `GET /api/articles?q=&category=&page=&size=&sortBy=&sortDir=` | Authenticated |
| Get knowledge article detail | `GET /api/articles/{id}` | Authenticated |
| List/search snippets | `GET /api/snippets`, `GET /api/snippets/search` | Authenticated (`DRAFT` scoped to owner/`ADMIN`) |
| Get snippet detail | `GET /api/snippets/{id}` | Authenticated (`DRAFT` restricted to owner/`ADMIN`) |
| `addSnippet()` | `POST /api/snippets` | Authenticated |
| `updateSnippet()` | `PUT /api/snippets/{id}` | Owner or `ADMIN` |
| `deleteSnippet()` | `DELETE /api/snippets/{id}` | Owner or `ADMIN` |
| `toggleLikeSnippet()` | `PATCH /api/snippets/{id}/like` | Authenticated (idempotent toggle) |
| `addSnippetComment()` | `POST /api/snippets/{id}/comments` | Authenticated |
| List/search questions | `GET /api/questions?q=&technology=&tag=&status=&page=&size=&sortBy=&sortDir=` | Authenticated |
| Get question detail | `GET /api/questions/{id}` | Authenticated |
| `addQuestion()` | `POST /api/questions` | Authenticated |
| `updateQuestion()` | `PUT /api/questions/{id}` | Owner or `ADMIN` |
| `deleteQuestion()` | `DELETE /api/questions/{id}` | Owner or `ADMIN` |
| `toggleLikeQuestion()` | `PATCH /api/questions/{id}/like` | Authenticated (idempotent toggle) |
| `addQuestionComment()` | `POST /api/questions/{id}/comments` | Authenticated |
| List answers | `GET /api/questions/{id}/answers` | Authenticated |
| `addAnswer()` | `POST /api/questions/{id}/answers` | Authenticated |
| Update/Delete answer | `PUT /api/answers/{id}`, `DELETE /api/answers/{id}` | Owner or `ADMIN` |
| `acceptAnswer()` | `PATCH /api/questions/{id}/answers/{answerId}/accept` | Question owner or `ADMIN` |
| `toggleHelpfulVote()` | `PATCH /api/answers/{id}/helpful` | Authenticated (idempotent toggle) |
| Add answer comment | `POST /api/answers/{id}/comments` | Authenticated |
| Get/Delete comment | `GET /api/comments/{id}`, `DELETE /api/comments/{id}` | Authenticated / Owner or `ADMIN` |
| List/add/delete bookmarks | `GET /api/bookmarks`, `POST /api/bookmarks`, `DELETE /api/bookmarks/{id}` | Authenticated (user-scoped; `SNIPPET`, `QUESTION`, `ARTICLE`, `DISCUSSION`) |
| List/search discussions | `GET /api/discussions?channel=&q=&tag=&page=&size=&sortBy=&sortDir=` | Authenticated |
| Get/create/update/delete discussion | `GET /api/discussions/{id}`, `POST /api/discussions`, `PUT /api/discussions/{id}`, `DELETE /api/discussions/{id}` | Authenticated / Owner or `ADMIN` |
| `toggleLikeDiscussion()` | `PATCH /api/discussions/{id}/like` | Authenticated (idempotent toggle) |
| List/add discussion replies | `GET /api/discussions/{id}/replies`, `POST /api/discussions/{id}/replies` | Authenticated |
| Delete discussion reply | `DELETE /api/discussions/{id}/replies/{replyId}` | Reply owner or `ADMIN` |
| List notifications | `GET /api/notifications?unreadOnly=` | Authenticated (recipient-scoped) |
| Unread notification count | `GET /api/notifications/unread-count` | Authenticated (recipient-scoped) |
| `markNotificationRead()` | `PATCH /api/notifications/{id}/read` | Recipient |
| `markAllNotificationsRead()` | `PATCH /api/notifications/read-all` | Recipient |
| `clearNotifications()` | `DELETE /api/notifications` | Recipient |
| `addReport()` | `POST /api/reports` | Authenticated |
| List categories | `GET /api/categories` | Authenticated |
| Manage categories | `POST /api/categories`, `PUT /api/categories/{id}`, `DELETE /api/categories/{id}` | `ADMIN` |
| List tags | `GET /api/tags` | Authenticated |
| Manage tags | `POST /api/tags`, `PUT /api/tags/{id}`, `DELETE /api/tags/{id}` | `ADMIN` |
| Manage users | `GET /api/users`, `POST /api/users`, `GET /api/users/{id}`, `PUT /api/users/{id}`, `PATCH /api/users/{id}/status`, `DELETE /api/users/{id}` | `ADMIN` (self for `/me` & own `{id}`) |
| Self user endpoints | `GET /api/users/me`, `PUT /api/users/me` | Authenticated (self) |
| Admin dashboard & analytics | `GET /api/admin/dashboard`, `GET /api/admin/analytics` | `ADMIN` |
| Admin reports | `GET /api/admin/reports`, `PATCH /api/admin/reports/{id}` | `ADMIN` |
| Admin activity log | `GET /api/admin/activity?userId=&action=&targetType=&startDate=&endDate=&page=&size=&limit=&sortBy=&sortDir=` | `ADMIN` |
| Team Leader dashboard | `GET /api/leader/dashboard` | `TEAM_LEADER` |
| Team Leader members & contributions | `GET /api/leader/team-members`, `GET /api/leader/contributions` | `TEAM_LEADER` |
| Team Leader analytics & review queue | `GET /api/leader/analytics`, `GET /api/leader/review-queue` | `TEAM_LEADER` |
