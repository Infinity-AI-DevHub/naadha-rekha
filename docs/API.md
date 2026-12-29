# REST API

| Method | Endpoint | Validation and behaviour |
| --- | --- | --- |
| GET | `/api/health` | Checks database access. |
| POST | `/api/alerts` | Requires affirmative consent, channel and a valid contact. Repeated signups return success without adding another record. |
| POST | `/api/events` | Accepts visits and ticket clicks. The API does not accept order events from the browser. |

Development OpenAPI JSON is available at `/api/docs-json`. Browser requests are routed through the web app on the same origin. Authenticated organizer reporting and payments are pending.
