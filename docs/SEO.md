# Search and social previews

The home page uses the Next.js Metadata API for its bilingual title, description, canonical homepage URL, Open Graph image and large social card. Artist deep links and campaign parameters use the same canonical homepage. The indexable build publishes a homepage sitemap and WebSite JSON-LD.

- Review environments use `SITE_INDEXABLE=false`. Set `NEXT_PUBLIC_SITE_URL` to the review origin if share previews are needed. Crawlers may fetch the page to read its `noindex` directive. The robots file excludes API routes and the review sitemap is empty.
- For an approved public launch, set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin and `SITE_INDEXABLE=true` before building. Verify metadata, the image response, robots.txt and sitemap.xml on that deployment. Submit the sitemap to Search Console once the owner has verified the domain.
- MusicEvent JSON-LD uses the confirmed date and Colombo Lotus Tower venue in the indexable build. It uses a date-only startDate until show time is confirmed. Add offers only when prices and availability are published.

References: [Next.js Metadata API](https://nextjs.org/docs/app/api-reference/functions/generate-metadata) and [Google Event structured data](https://developers.google.com/search/docs/appearance/structured-data/event).
