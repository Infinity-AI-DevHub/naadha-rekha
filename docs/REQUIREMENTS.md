# Requirements and acceptance mapping

| Requirement | Task | Evidence |
| --- | --- | --- |
| Approved concert UI, accessible on mobile and desktop | NR-001, NR-002 | Production browser smoke and future Playwright visual/accessibility coverage |
| Consent-based alerts and campaign attribution | NR-001, NR-003 | Vitest contracts and MySQL integration coverage |
| First-party checkout, verifiable tickets and organizer operations | NR-003, NR-004 | Staging payment, concurrency and redemption tests |
| Secure, observable and recoverable release | NR-005 | Staging deployment, scanning, load and restore evidence |

The organizer confirmed 26 March 2027 at Colombo Lotus Tower. Show time, prices, capacities, refund terms, notification providers and merchant credentials require confirmation.

SEO and social previews map to NR-007. Approved production indexing and Event structured data map to NR-008.

Security, privacy, financial and inventory integrity, fraud prevention and operational resilience are mandatory acceptance criteria for NR-003 through NR-005. See the [security policy and release gate](SECURITY.md).
