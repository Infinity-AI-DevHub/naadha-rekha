# Failure scenarios

NR-004 and NR-005 target behavior and acceptance matrix. See [test evidence](RELIABILITY_TESTING.md).

| Failure | Expected result | Recovery and acceptance check |
| --- | --- | --- |
| Parallel final ticket, overlapping seats or mixed-size requests | Only requests meeting all capacity conditions commit. | Run synchronized clients against MySQL. Compare surviving allocations and counters. Repeat for shared, promo, purchase and admin limits. |
| Double-click, refresh, multiple tabs, duplicate command or lost commit response | Same scoped key presents the recorded result. Conflicting payload cannot mutate it. | Race identical and conflicting keys, cut the response after commit, then reload status. |
| Browser crash, closure, degraded connectivity, expired login or device change | Reservation and initiated attempt remain durable. User recovers only after verifying ownership. | Close browser at each boundary and verify later authorized status retrieval. Assert cross-owner denials. |
| Server crash before or after commit, deadlock or broken MySQL connection | Complete rollback or one durable result. | Kill database client or app at controlled markers. Verify whole-transaction retry and ambiguous commit lookup. |
| Expiry worker late or races settlement/cancellation | An expired hold is ineligible regardless of worker schedule. No double release or allocation. | Run both lock orders and exercise verification exactly at the deadline. |
| Provider timeout, unreachable gateway or missing browser return | Attempt status pending or unknown. No new charge while unresolved. | Capture then lose response in simulator. Replay provider result while browser remains closed. |
| Duplicate, delayed, malformed or out-of-order notifications | Valid receipts persist once and state does not regress. | Replay accepted events and malformed events, reverse ordering and kill server before acknowledgement. |
| Late payment after resale, surplus captures, amount or currency mismatch | Capacity remains bounded. Money is tracked and routed to controlled review or refund. | Race release and capture. Repeat with and without recoverable stock, then check financial effect totals. |
| Partial refund, failed refund, reversal or chargeback | Outstanding refund budget stays reserved until a definitive outcome. Later reversals remain visible. | Lose provider response after refund, compare duplicate attempts and settlement rows, verify authorized remediation. |
| Worker dies during outbox claim, rendering or delivery | Financial and entitlement state remains valid; delayed work is reclaimable. | Kill worker after claim and after external effect. Verify no duplicate ticket and exercise safe replay. |
| Redis unavailable, queue partitioned, downstream service overloaded | Critical mutations fail safely if prerequisites cannot be confirmed; durable intent survives queue loss. | Break dependencies, verify backpressure and protected status reads, then restart and reconcile. |
| Concurrent scanners or disconnected scanner | At most one admitted; disconnected scanner cannot authorize admission. | Race workers and replay a scan after packet loss. Verify admission record and staff identity. |
| Capacity edited during sales, transfer races scan, stale backup restored | Authorized limits remain valid and previous admission is preserved. | Force concurrent admin changes, validate ordered locks and rehearse restore fencing. |
| Clock skew, credential rotation or a webhook secret rollover | DB deadline governs holds; verification uses the documented key lifecycle. | Exercise time boundaries and rollback of rotation in sandbox. |
| Incorrect settlement export date, duplicate reports or missing refunds | Detect currency, date, count and balance discrepancies. | Import overlapping reports, compare provider transaction identifiers and cursor checkpoints. |
