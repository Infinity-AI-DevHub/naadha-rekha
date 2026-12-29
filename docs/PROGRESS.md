# Progress

NR-001 introduced the approved workspace, web bridge, API and migration. Verification and launch gates are recorded in [Testing](TESTING.md). No deployment has been authorized.

- MySQL 8.4 migration and REST smoke passed against an isolated database.
- The approved UI loaded from the built Next.js app. Headless Chrome verified the artist deep link and closed ticket sales.
- Organizer exports require NR-003. Full native React component migration and production controls remain in the backlog.

NR-007 added search and share metadata, crawl controls, a homepage sitemap and WebSite structured data. Indexing requires the approved HTTPS origin and explicit build opt-in. NR-008 tracks confirmed event details and publication.
