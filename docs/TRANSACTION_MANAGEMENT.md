# Transaction management

NR-004 target design. Keep DB transactions short and make all provider calls outside them.

1. Authorize the subject and normalize the command. Claim a unique subject, operation and idempotency key. Compare a hash of normalized semantic parameters before reusing the committed result. Concurrent matching requests share one outcome. Conflicting reuse fails without side effects.
2. Acquire indexed locks in canonical order. Read database time after waiting on locks. Check guards, write allocations and state changes, append audit history, and write the response reference and outbox in the same commit. Store only the minimum replayable data. Keep business uniqueness constraints even when response-cache idempotency records expire.
3. Retry a classified deadlock or transient rolled-back transaction with bounded jitter and an overall deadline. For an ambiguous commit, query by the original operation key on the primary before repeating the command. Do not retry business rejections, validation failures or unknown provider charges blindly.
4. A dispatcher reads committed outbox rows in bounded batches. Use a lease and claim version, execute external calls after commit, and compare the lease version before marking completion. Expired leases are reclaimable. Delivery is at least once. The consumer enforces unique business effects.
5. Bound concurrency, execution time, and retries per queue. Use exponential backoff with jitter, classify terminal and transient failures, record dead-letter reasons without secrets, and require authorized audited replay. Recover lost queue notifications through a periodic scan of MySQL outbox rows.

Reserve separate worker and HTTP connection budgets. Set lock wait and request deadlines that prevent queue buildup. Use UTC database timestamps and interpret event display time through the configured event time zone. Audit request and correlation IDs, transition actor and reason, operation and provider references, without recording credentials, raw card data or recovery tokens.
