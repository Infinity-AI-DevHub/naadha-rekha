# Naada Rekha prelaunch load test

**NR-005 · 29 December 2026 · Local production-mode benchmark**

## Executive finding

**The current homepage failed the local announcement-traffic stress test.** The homepage response is about 4 MB on the wire even with gzip. The 50-visit/s mixed run failed 2,477 of 3,734 attempted HTTP requests, and 1,179 of 3,000 scheduled visits never started. A sustained 20/s homepage-only run also timed out. Optimize page weight and edge delivery before using this build for a large public traffic spike.

The direct prelaunch API completed a 1,200 events/s single-counter stage with zero drops or HTTP failures. At the 2,400/s distributed target, all 35,983 started requests succeeded and 18 scheduled iterations were dropped by k6. Those short direct API runs establish local throughput observations. Public ingress, end-to-end capacity and production scale require separate evidence.

## Test environment

- Apple M2 Pro, 10 logical CPUs, 16 GiB RAM, macOS 26.4 ARM64. The load generator and servers shared the same machine.
- Working tree based on commit `af04796` with local changes. Next.js 16.5.3 production build and one NestJS/Fastify process on Node 24.22.2, backed by fresh MySQL 8.4.11 and Redis 8.6.1 instances bound to loopback. The Prisma migration applied successfully.
- k6 1.2.3 used open-model constant arrival rates, up to 300 virtual users and a five-second HTTP timeout. Most stages ran for 15–20 seconds. Public ingress, TLS, CDN, remote service latency, browser rendering, third-party assets and resource downloads are outside these results.
- The web build used review indexing settings and targeted the isolated API. The mixed scenario sent a homepage GET followed by a visit POST through the Next.js rewrite, with an alert signup on approximately 5% of iterations. It attempted the POST even if the homepage GET timed out, to measure both paths under load.
- Each synthetic visitor had a test-only forwarded address from the IPv6 documentation range. The loopback peer was explicitly trusted for this private test so individual visitor quotas did not obscure backend capacity. A separate same-address probe sent 12 alert attempts through the web origin and got 10 HTTP 200s and two HTTP 429s. This does not verify the production forwarding chain.
- The distributed event profile spread writes across six sources and two event types. The hot-row profile sent every event to one source and event pair. Approximately 10% of signup attempts used two shared synthetic email addresses to exercise deduplication.

## How to read the results

A target of 50/s means 50 scheduled iterations per second during the load window. A mixed iteration issues roughly two HTTP requests and sometimes a third. HTTP counts may therefore exceed iteration counts. Dropped iterations are scheduled work k6 could not start within its virtual-user ceiling. Error rates among attempted requests exclude those drops. Percentiles include failed requests, and values near 5,000 ms indicate the timeout. Some healthy stages started one additional iteration on the timing boundary.

Completed test stages use rates, not counts of unique or simultaneous visitors. As a planning conversion, 3,000 uncached homepage visits arriving evenly in one minute would give 50 HTML requests/s before asset traffic. The same total arriving in ten seconds would give 300 HTML requests/s.

## Load results

| Run | Profile | Target/s | Seconds | Iterations | Dropped | HTTP OK | HTTP failed | p95 ms | p99 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | home | 10 | 6 | 61 | 0 | 61 | 0 | 41.65 | 42.51 |
| 2 | home | 50 | 15 | 661 | 90 | 424 | 237 | 5000.17 | 5000.56 |
| 3 | home | 150 | 15 | 1,220 | 1,031 | 386 | 834 | 4999.91 | 5000.25 |
| 4 | home | 300 | 15 | 1,187 | 3,314 | 350 | 837 | 4931.09 | 5000.04 |
| 5 | events | 150 | 15 | 2,251 | 0 | 2,251 | 0 | 1.92 | 4.92 |
| 6 | events | 600 | 15 | 9,001 | 0 | 9,001 | 0 | 0.90 | 1.44 |
| 7 | hot | 600 | 15 | 9,001 | 0 | 9,001 | 0 | 0.93 | 1.35 |
| 8 | signup | 150 | 15 | 2,251 | 0 | 2,251 | 0 | 2.22 | 4.79 |
| 9 | signup | 450 | 15 | 6,751 | 0 | 6,751 | 0 | 1.52 | 3.58 |
| 10 | mixed | 50 | 20 | 606 | 394 | 542 | 701 | 5000.54 | 5001.13 |
| 11 | mixed | 150 | 20 | 621 | 2,380 | 360 | 914 | 5000.30 | 5004.41 |
| 12 | mixed | 50 | 60 | 1,821 | 1,179 | 1,257 | 2,477 | 5000.52 | 5001.30 |
| 13 | health | 100 | 8 | 800 | 0 | 800 | 0 | 3.52 | 7.16 |
| 14 | home (identity) | 50 | 15 | 660 | 90 | 432 | 228 | 4999.96 | 5000.58 |
| 15 | home | 20 | 60 | 1,120 | 81 | 622 | 498 | 5000.08 | 5000.31 |
| 16 | hot | 1,200 | 15 | 18,001 | 0 | 18,001 | 0 | 0.67 | 0.91 |
| 17 | events | 2,400 | 15 | 35,983 | 18 | 35,983 | 0 | 0.72 | 4.39 |
| 18 | health | 100 | 8 | 801 | 0 | 801 | 0 | 2.08 | 4.51 |
| 19 | mixed | 15 | 60 | 888 | 13 | 1,821 | 0 | 1512.89 | 1718.27 |

The highest clean homepage-only stage was 10/s for six seconds. At 15 visits/s for 60 seconds, the mixed run returned 1,821 successful requests, but dropped 13 scheduled visits and homepage p95 rose to 1.65 seconds. At 20/s for 60 seconds, the homepage-only stage had 498 failures and 81 dropped iterations. Turning off gzip at 50/s still produced 228 failures and 90 drops. This comparison does not isolate a single CPU or I/O cause, and disabling compression alone did not recover throughput.

### Mixed-traffic route latency

| Run | Target visits/s | Homepage p95 / p99 | Attribution p95 / p99 | Alert signup p95 / p99 |
| --- | ---: | ---: | ---: | ---: |
| 10 | 50 | 5,000.8 ms / 5,001.6 ms | 4,825.1 ms / 4,954.8 ms | 3,956.0 ms / 4,696.6 ms |
| 11 | 150 | 5,000.7 ms / 5,008.5 ms | 4,663.9 ms / 4,835.4 ms | 3,622.8 ms / 3,901.3 ms |
| 12 | 50 | 5,000.8 ms / 5,002.6 ms | 4,826.4 ms / 4,945.7 ms | 4,656.0 ms / 4,781.8 ms |
| 19 | 15 | 1,654.0 ms / 1,769.3 ms | 43.1 ms / 50.4 ms | 43.1 ms / 54.0 ms |

The 100/s health probes through Next.js after both stress sequences had zero HTTP failures or drops. The final one-shot health probe returned HTTP 200. These probes show recovery on the lightweight health route.

[Machine-readable k6 summaries, MySQL snapshots and observed API status counts](2026-12-29-prelaunch-results.json)

## Homepage payload

| Response | Bytes received |
| --- | ---: |
| Homepage HTML, no compression | 5,713,804 |
| Homepage HTML, complete gzip response | 3,969,911 |
| UI script, gzip | 20,097 |
| Seven Next.js JavaScript chunks referenced by the HTML, gzip total | 178,483 |
| Stage social image, JPEG | 245,533 |

The homepage was prerendered and Next.js reported a cache hit. The approved UI source embeds eight unique JPEG/WebP images totaling 2,439,948 base64 characters. Every image payload appears twice in the returned HTML, contributing 4,879,896 bytes, about 85% of the uncompressed document. The two occurrences are in the rendered markup/styles and the App Router payload. Process samples during stress showed Next.js using about one to three CPU cores. CPU samples were spot checks rather than continuous profiling.

As an offline sizing experiment, replacing the base64 payloads in the saved response with short asset URLs produced an 833,876-byte document and a 317,991-byte gzip file at level 6. This estimates the HTML reduction from externalizing images. It excludes image downloads and does not measure an implemented optimization.

## Database and rate-limit findings

| Workload | Successful HTTP responses | Observed MySQL result |
| --- | ---: | --- |
| Distributed campaign events at 600/s | 9,001 | 9,001 counter increments and zero InnoDB row lock waits |
| Single campaign row at 600/s | 9,001 | 9,001 increments and 36 row lock waits totaling 36 ms |
| Single campaign row at 1,200/s | 18,001 | 18,001 increments and 91 row lock waits totaling 36 ms |
| Distributed campaign events at a 2,400/s target | 35,983 | 35,983 increments and 226 row lock waits totaling 496 ms |
| Alert signups at 150/s | 2,251 | 2,027 new unique rows and 2,027 signup increments |
| Alert signups at 450/s | 6,751 | 6,075 new unique rows and 6,075 signup increments |

The alert endpoint returns HTTP 200 for both new and duplicate contacts. The two signup stages yielded 8,102 new unique rows from 9,002 accepted requests. The other 900 were duplicate attempts. Every stage had identical increments in signup rows and signup attribution. Direct event response counts reconciled with database increments.

The mixed runs produced client timeouts even though the API completed requests behind the saturated web origin. API response logs captured a point-in-time slice and some writes committed outside that slice. A timed-out tracking response therefore needs to be treated as an uncertain write outcome. The signup unique key already suppresses repeated contact attribution.

The local MySQL peak was 26 used connections, including diagnostic sessions. Redis peak memory was 11,342,848 bytes with zero evictions or rejected connections. The hot-row test detected InnoDB contention without a customer-visible error in the local sample. Current data does not justify an additional index or a counter redesign. Repeat against the planned storage, network and concurrency before choosing a counter architecture change.

## Launch preparation

| Priority | Action | Evidence to collect |
| --- | --- | --- |
| P0 | Extract the inline images into versioned static assets and serve appropriately sized WebP/AVIF variants. Keep the approved artwork and layout. | Record HTML and total first-visit transfer before and after, then check desktop and mobile visual parity. A proposed starting budget for compressed HTML is 150 KB. |
| P0 | Cache public homepage HTML and static assets at the edge, and serve precompressed bytes where practical. Keep API writes outside the cache and separate HTML from App Router payloads in cache policy. | Measure warm and cold cache rates, origin request rate, compression CPU and responses during a purge or deployment. At the current size, 50 gzip HTML responses/s represent about 1.6 Gbit/s of body data alone. |
| P0 | Confirm the expected peak visits per minute, burst window, signup conversion and traffic distribution with the organizer. | Load-test production-equivalent staging from a separate generator using the agreed mix, a sustained peak and a short burst at twice the forecast. Include browser waterfalls and simulated mobile network conditions. |
| P1 | Monitor API throughput, response codes, MySQL pool and row locks, Redis latency and route-specific 429/503 rates. | Verify shared-network behavior and compare normal campaign distribution with an announcement that concentrates traffic on one campaign. |
| P0 for ticketing | Run a separate capacity and correctness test once checkout, payment and issuance exist. | Exercise concurrent reservations and inventory correctness, payment callback idempotency, issuance and admission under load. |

Proposed staging acceptance for the agreed peak is zero dropped iterations, under 0.1% unexpected HTTP errors, p95 under 250 ms for cached homepage responses and under 100 ms for prelaunch API writes, with exact signup and attribution reconciliation. These are planning targets pending owner approval. Checkout, payments, ticket issuance, admission, multi-replica behavior and recovery were outside this benchmark. Production release capacity remains unverified.

## Reproduce

Use an isolated MySQL database with the versioned migration and an isolated Redis instance. Configure the production build with `API_ORIGIN=http://127.0.0.1:4400` and run the web server on loopback port 4300. Start the API in production mode on 4400 with a dedicated DB URL, Redis URL, rate-limit secret and `TRUSTED_PROXY_IPS=127.0.0.1` for this test only. Assign a different numeric `RUN_ID` to each stage to avoid reusing visitor quota buckets within a minute.

```sh
PROFILE=home RATE=50 DURATION=15s RUN_ID=2 \
  k6 run --summary-export=home-50.json docs/testing/load/prelaunch.js

PROFILE=events RATE=600 DURATION=15s RUN_ID=6 ORIGIN=http://127.0.0.1:4400 \
  k6 run --summary-export=events-600.json docs/testing/load/prelaunch.js
```

Run MySQL counts and `SHOW GLOBAL STATUS` immediately before and after each stage. Capture deltas for the relevant `CampaignCount` entries, `TicketAlert` rows, `Innodb_row_lock_waits` and `Innodb_row_lock_time`. Compare API response status counts against those deltas. Use `ENCODING=identity` for the homepage diagnostic.
