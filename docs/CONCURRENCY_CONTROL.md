# Concurrency control

NR-004 target design. Explicitly verify the production MySQL isolation level and lock behavior in integration tests.

| Operation | Database guard |
| --- | --- |
| Reserve general admission | Lock shared event, category, promo and purchase-limit rows in stable order. On each pool use a primary-key conditional update requiring available units to cover the complete request. Roll back all writes if any claim fails. |
| Reserve assigned seats | Lock each seat claim by indexed identity in sorted order and enforce one current claim per seat. Charge shared and category limits in the same transaction. |
| Expire, settle or cancel | Lock the same inventory and reservation/booking rows in the canonical order. Evaluate deadline against database UTC after acquiring locks. Release or convert the allocation exactly once. |
| Late successful payment | Resolve existing reference and current state. If eligible under policy, attempt a fresh conditional allocation in the same transaction as confirmation. Otherwise record a financial exception and enqueue authorized refund review. |
| Capacity change or comp | Lock the same affected pools. Reject any reduction below held plus committed units. Require explicit authorization and audit. Use the regular allocation path for comps. |
| Transfer or scan | Lock the ticket and its eligibility records. Check current owner, event, cancellation, transfer policy and redemption state. Make the ownership or redemption change and append history atomically. |
| Concurrent refund approvals | Lock the capture and refund budget, include unresolved refund attempts in reserved refund value, and create one durable request identity. |

Candidate global order is event capacity, category/promo/quota keys in sorted order, seat keys in sorted order, reservation and booking, payment and refund, then ticket. For operations starting with a booking reference, read the immutable key list, acquire ordered locks and re-read state before writing. Prove the final order for every command and worker path. Prefer indexed equality predicates and bounded work per transaction. Neither a cache lock nor a scheduler grants authority to sell, refund or scan.
