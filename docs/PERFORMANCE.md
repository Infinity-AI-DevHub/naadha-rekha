# Performance

The approved site and script route are prerendered. The Next.js bridge serves eight concert images from versioned, immutable URLs. Gzip homepage HTML fell from 3.97 MB to 316 KB after removing the inline copies. See the [optimization report](testing/load/2026-12-29-homepage-optimization.md) and [original benchmark](testing/load/2026-12-29-prelaunch-report.md).

The root HTML remains the standalone design reference. When replacing a concert image, add a static asset named with the first 16 characters of its SHA-256 digest under `apps/web/public/concert-images`. Map the full SHA-256 of the decoded source image to the filename in `apps/web/lib/concert-images.json`. The bridge keeps unknown source images inline, so check built HTML and payload size after changing the design reference.

Verify edge caching and compression. Set asset, latency and load targets with the organizer, then test full browser requests, public ingress and origin separately on production-equivalent staging.
