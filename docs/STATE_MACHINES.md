# State machines

NR-004 proposed states. Finalize policy and provider mappings before enabling checkout. Write guard predicates, version updates and transition history in one transaction. The implemented hold foundation supports HELD → EXPIRED only, with timestamps and a durable mapping from the original request to the hold. The reservation result can be replayed after expiry. Callers must read the hold state and enforce the database deadline on later actions. Same-state retries return the recorded result. Stale events remain available for audit and reconciliation.

| Entity | Allowed main transitions | Exceptional recovery |
| --- | --- | --- |
| Reservation | HELD → CONSUMED, EXPIRED or RELEASED | These are terminal for that allocation. An authorized late settlement may create a fresh allocation atomically. |
| Booking | AWAITING_PAYMENT → VERIFYING → CONFIRMED. AWAITING_PAYMENT or VERIFYING may become EXPIRED or CANCELLED if their guards allow it. | EXPIRED or CANCELLED with verified money → REVIEW. REVIEW → CONFIRMED only with authorized fresh allocation. Otherwise direct to REFUND_PENDING. |
| Payment attempt | CREATED → PENDING, UNKNOWN or DEFINITIVELY_FAILED. PENDING or UNKNOWN → CAPTURED or DEFINITIVELY_FAILED with provider evidence. | Adverse events after capture create reversal or dispute records and a review. A notification inconsistent with a terminal state is reconciled independently. |
| Refund | PENDING_APPROVAL → AUTHORIZED → SUBMITTED or UNKNOWN → REFUNDED or DEFINITIVELY_FAILED. | Definitive failure can allow another attempt against the same remaining budget after review. Unknown stays reserved and is queried before retry. Track partial refunds separately. |
| Ticket | ISSUED → REDEEMED or VOID. | An authorized transfer changes owner and rotates the access token only while eligible. A chargeback or cancellation affecting an admitted ticket creates an exception without erasing admission history. |

Booking confirmation can enqueue PDF and notification work. Delivery state remains independent from the booking, payment and ticket. Multiple successful provider attempts produce separate financial effects and an exception for surplus value. Money movements remain auditable after a reversal, dispute or refund.
