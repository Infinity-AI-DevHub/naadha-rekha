# Payment and ticket integrity

NR-004 is blocked on the gateway, merchant configuration, inventory, pricing and refund policy. This document defines design and acceptance requirements for the provider review.

## Checkout and inventory

- Derive price, currency, quantities, fees and discount eligibility on the server. Use integer minor units or fixed-precision decimals with explicit rounding and currency rules. Create a unique order and payment attempt reference and persist the authoritative total.
- Scope access to the buyer and event. In one MySQL transaction lock affected inventory and discount records in a consistent order, enforce capacity and quantity constraints, and create a reservation with server-generated expiry. Enforce unique references and database-backed invariants. Retry transient lock conflicts safely. Bound active reservations and promo usage across concurrent requests.
- Define and test an explicit transition table for reservations, bookings, payment attempts, refunds and tickets. Candidate booking states are reserved, confirmed, expired and cancelled. Candidate payment states are pending, confirmed, failed, reversed and refunded, with refund attempts tracked separately. Finalize transition guards, late-payment/refund policy and terminal-state behavior with the organizer and provider before implementation.
- Expiration and payment confirmation must serialize against the same reservation. Integrate authoritative provider state into release decisions. An uncertain or late settlement enters reconciliation. It cannot issue a ticket against released inventory. Resolve by an authorized disposition under the agreed policy.

## Gateway and reconciliation

- Use official provider documentation and a hosted checkout on an approved destination. Keep merchant credentials server-side and exclude raw card details, CVV and prohibited payment data from every application channel, including logs. Have the merchant and acquirer confirm PCI DSS scope, provider validation and applicable SAQ before launch. [PCI Security Standards Council](https://blog.pcisecuritystandards.org/important-updates-announced-for-merchants-validating-to-self-assessment-questionnaire-a)
- Browser returns display status derived from the server. Confirm payment only from trusted provider evidence. Verify callbacks using the documented signature mechanism and exact data representation, then validate merchant, transaction and order references, amount, currency, status and applicable timestamps. Independently query the provider when supported and reconcile discrepancies.
- Persist unique provider event and transaction identifiers. Use scoped idempotency keys bound to the operation and payload, and atomically commit verified financial transitions and outbox entries. Retried jobs and notification deliveries must be safe. After timeouts or ambiguous responses, query or reconcile before repeating an operation that could charge or refund.
- Reconcile settlement reports against local payments and refunds. Queue delayed, duplicated, out-of-order or unmatched events, interrupted checkouts, partial failures, downtime, chargebacks, cancellations and reversals for defined handling. Restrict refunds to authorized staff, require step-up authentication and approval as policy dictates, enforce remaining refundable balance and record audit evidence. Evaluate ticket revocation and resale against authoritative transaction and admission state.

## Ticket issuance and redemption

Issue once per paid entitlement using unique constraints and an idempotent outbox. Generate opaque high-entropy tokens with the approved cryptographic library and store hashes where practical. Keep personal data out of QR codes and tokens out of logs, URLs sent to third parties, analytics and referrers. Limit ticket retrieval to the buyer or an authorized delegated delivery flow. Require authorized event staff, confirm event and ownership or entitlement policy, paid status and revocation state, and atomically mark the ticket redeemed with its audit record. Define a fail-closed scanner workflow for network loss. Prove concurrent scans admit at most once.
