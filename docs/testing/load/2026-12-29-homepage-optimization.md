# Naada Rekha homepage optimization

**NR-002 and NR-005 · 29 December 2026 · Before and after local load testing**

## Change and design verification

The production Next.js bridge replaces the eight inline concert images with content-versioned static files. It matches each embedded source by SHA-256 and uses a year-long immutable cache policy on the versioned URLs. The standalone design reference still works as a self-contained HTML file. No layout, image dimensions, styles, lazy-loading attributes or UI scripts were changed.

JPEG assets were losslessly re-encoded with optimized entropy tables and progressive encoding when the output was smaller. The existing WebP was copied as-is. All eight optimized assets matched their source dimensions and decoded RGB pixel hashes. Prerendered CSS, header-to-footer markup and footer content matched the baseline after replacing the expected image URLs. All eight asset URLs were present in the built HTML, and no embedded JPEG/WebP remained.

Headless Chrome at 1154 × 954 and 390 × 844 loaded and decoded each versioned asset, confirmed the immutable headers, and switched the artist spotlight to the expected image. The footer was present at both sizes. The production build, changed-file ESLint and Prettier checks passed.

## Transfer size

| Measure | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| Homepage HTML, uncompressed | 5,713,804 B | 834,295 B | 85.40% |
| Homepage HTML, gzip on the wire | 3,969,911 B | 316,251 B | 92.03% |
| Gzip HTML plus all eight concert images | 3,969,911 B | 2,106,106 B | 46.95% |

The last row counts every extracted image once, with a combined size of 1,789,855 bytes. It excludes JavaScript, external fonts and map requests. It represents transfer if all eight images are fetched on an empty cache, even if the browser defers some below-the-fold images. Cached image bytes can be reused across repeat visits. The standalone font data is still inlined in the document.

## Benchmark method

The baseline is the [original 19-stage run](2026-12-29-prelaunch-report.md). The repeat used the same Apple M2 Pro and 16 GiB host, k6 1.2.3, Node 24.22.2, Next.js production build, MySQL 8.4.11, Redis 8.6.1, fresh schema, route mix, arrival rates, durations, five-second HTTP timeout and 300-virtual-user limit. The load generator shared the host. Direct API, signup, hot counter and recovery profiles were repeated alongside homepage and mixed traffic. The optimized build used the same review indexing settings and isolation as the baseline.

The homepage load profiles fetched the HTML. Mixed iterations added one visit event and around 5% alert signups through the Next.js rewrite. They did not download the extracted images or simulate browser rendering. The transfer-size comparison accounts for the image bytes separately. Local results are not capacity claims for production ingress, CDN, TLS or users' networks.

## Main findings

- **50 visits/s for 60 seconds.** The baseline dropped 1,179 scheduled visits and failed 2,477 HTTP requests. The optimized build completed 3,001 visits and all 6,153 HTTP requests, with zero failures or drops. Homepage p95 improved from 5,001 ms to 28 ms. MySQL recorded 3,001 visit increments, and the 135 new signups matched 135 signup attribution increments.
- **150 visits/s for 20 seconds.** The baseline dropped 2,380 scheduled visits and failed 914 HTTP requests. The optimized build completed all 3,001 iterations and 6,153 requests. Homepage p95 was 150 ms, compared with 5,001 ms in the baseline. This was a short burst test. The separate homepage-only 150/s stage still dropped 53 scheduled requests, so the results at this rate varied by run.
- **300 homepage requests/s for 15 seconds.** Successful responses rose from 350 to 2,205, but the optimized run still failed 259 responses and dropped 2,037 scheduled requests. The origin is still vulnerable to saturation in this profile.

The direct API handled 18,001 writes in each 1,200 events/s hot-counter stage, with zero failures or drops. At 2,400 distributed events/s, both runs persisted every started request. The baseline dropped 18 iterations and the repeat dropped 158. The API and schema were unchanged, so these runs should not be used to claim an API throughput improvement. The next launch measurement is a staging run against the agreed peak with production edge caching, independent load generators, and cold and warm browser asset traffic.

## All 19 matched stages

Each result cell shows before → after. Drops are scheduled k6 iterations that could not start. A mixed iteration makes two or three HTTP requests. Stage p95 and p99 include failed requests. Use the linked evidence for the per-route mixed workload metrics and database snapshots.

| Run | Profile | Target/s | Duration | HTTP OK B → A | HTTP failed B → A | Drops B → A | p95 ms B → A | p99 ms B → A |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Homepage | 10 | 6s | 61 → 61 | 0 → 0 | 0 → 0 | 41.65 → 31.75 | 42.51 → 31.98 |
| 2 | Homepage | 50 | 15s | 424 → 750 | 237 → 0 | 90 → 0 | 5,000.17 → 32.98 | 5,000.56 → 36.50 |
| 3 | Homepage | 150 | 15s | 386 → 2,197 | 834 → 0 | 1,031 → 53 | 4,999.91 → 1,070.73 | 5,000.25 → 1,122.02 |
| 4 | Homepage | 300 | 15s | 350 → 2,205 | 837 → 259 | 3,314 → 2,037 | 4,931.09 → 4,936.17 | 5,000.04 → 4,999.99 |
| 5 | Events, distributed | 150 | 15s | 2,251 → 2,251 | 0 → 0 | 0 → 0 | 1.92 → 2.54 | 4.92 → 7.87 |
| 6 | Events, distributed | 600 | 15s | 9,001 → 9,001 | 0 → 0 | 0 → 0 | 0.90 → 1.02 | 1.44 → 1.54 |
| 7 | Events, one counter | 600 | 15s | 9,001 → 9,001 | 0 → 0 | 0 → 0 | 0.93 → 1.00 | 1.35 → 1.59 |
| 8 | Alert signups | 150 | 15s | 2,251 → 2,251 | 0 → 0 | 0 → 0 | 2.22 → 2.61 | 4.79 → 6.04 |
| 9 | Alert signups | 450 | 15s | 6,751 → 6,751 | 0 → 0 | 0 → 0 | 1.52 → 1.57 | 3.58 → 2.32 |
| 10 | Homepage + API | 50 | 20s | 542 → 2,050 | 701 → 0 | 394 → 0 | 5,000.54 → 27.22 | 5,001.13 → 30.43 |
| 11 | Homepage + API | 150 | 20s | 360 → 6,153 | 914 → 0 | 2,380 → 0 | 5,000.30 → 144.11 | 5,004.41 → 172.25 |
| 12 | Homepage + API | 50 | 60s | 1,257 → 6,153 | 2,477 → 0 | 1,179 → 0 | 5,000.52 → 27.06 | 5,001.30 → 29.06 |
| 13 | Health via web | 100 | 8s | 800 → 801 | 0 → 0 | 0 → 0 | 3.52 → 3.35 | 7.16 → 5.24 |
| 14 | Homepage (no gzip) | 50 | 15s | 432 → 751 | 228 → 0 | 90 → 0 | 4,999.96 → 8.31 | 5,000.58 → 11.60 |
| 15 | Homepage | 20 | 60s | 622 → 1,200 | 498 → 0 | 81 → 0 | 5,000.08 → 25.54 | 5,000.31 → 27.76 |
| 16 | Events, one counter | 1,200 | 15s | 18,001 → 18,001 | 0 → 0 | 0 → 0 | 0.67 → 0.64 | 0.91 → 0.95 |
| 17 | Events, distributed | 2,400 | 15s | 35,983 → 35,843 | 0 → 0 | 18 → 158 | 0.72 → 0.58 | 4.39 → 2.19 |
| 18 | Health via web | 100 | 8s | 801 → 800 | 0 → 0 | 0 → 0 | 2.08 → 3.18 | 4.51 → 4.43 |
| 19 | Homepage + API | 15 | 60s | 1,821 → 1,848 | 0 → 0 | 13 → 0 | 1,512.89 → 25.82 | 1,718.27 → 27.41 |

[Baseline k6 and MySQL evidence](2026-12-29-prelaunch-results.json) · [Optimized run evidence](2026-12-29-homepage-optimized-results.json) · [Reusable local test](prelaunch.js)
