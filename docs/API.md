# REST API

| Method | Endpoint | Validation and behaviour |
| --- | --- | --- |
| GET | `/api/health` | Checks database access. |
| POST | `/api/alerts` | Requires affirmative consent, channel and a valid contact. Repeated signups return success without adding another record. |
| POST | `/api/events` | Accepts visits and ticket clicks. The API does not accept order events from the browser. |

Development OpenAPI JSON is available at `/api/docs-json`. Browser requests are routed through the web app on the same origin. Authenticated organizer reporting and payments are pending.

NR-005 requires `application/json` on both prelaunch write routes. Unknown fields are rejected. The routes deny requests with browser Fetch Metadata marked `cross-site` and remain available to same-origin clients and clients without Fetch Metadata. All API responses use `Cache-Control: no-store`. Production Swagger routes are disabled.

Eligible JSON writes share a Redis-backed, fixed 60-second window per source IP and route across API replicas. The initial caps are 10 requests to `POST /api/alerts` and 120 to `POST /api/events`. In-quota requests that fail JSON or schema validation still count. A full window returns `429` with `Retry-After` in seconds. If the quota cannot be verified, both write endpoints return `503` with a five-second `Retry-After`. Health remains a MySQL readiness check.
