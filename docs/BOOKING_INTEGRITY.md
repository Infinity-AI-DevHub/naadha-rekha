# Booking integrity

NR-004 design and internal MySQL foundation. Public checkout remains closed. The application has a reservation repository for single-pool inventory, scoped request replay, and expiry release. It is not registered as an HTTP controller or a worker. Multi-pool and seat allocation, payment, refunds, ticket issuance and recovery authorization remain implementation phases.

## Invariants

- For each shared, category, promotional or allocation pool, available + held + committed = approved capacity. Counters are integers and nonnegative. Every held or committed unit corresponds to a durable allocation record. A reservation past its deadline is ineligible for ordinary confirmation, even if its held units await release.
- Each reserved seat has exactly one current claim or is available. A reservation can claim several seats and pools only as one transaction. Event capacity is charged once per entitlement even when an entitlement uses several intersecting pools.
- Purchase and promotion quotas cover eligible holds and committed purchases according to organizer policy. Complimentary and administrative allocations go through the same capacity controls and explicit audited pricing authority. A transfer changes ownership without allocating a new unit. A cancellation releases only units the approved resale and admission policies permit.
- A booking becomes confirmed only with committed capacity and authoritative, matching funds or a specifically authorized zero-value entitlement. Issue at most one ticket per entitlement. Admission consumes a ticket once. Financial refunds and event admission are separate decisions.
- Snapshot the approved price, tax, fees and currency in integer minor units. Provider settlement, capture, refund, reversal and dispute effects are separately identified and retained. The refundable amount cannot exceed eligible captured value less completed and outstanding authorized refunds.

## Ownership and customer experience

Use authenticated subject checks or a short-lived verified recovery grant. A reference alone grants no access. Require re-verification across devices, redact references and secrets from logging and analytics where applicable, apply CSRF controls to authenticated browser mutations and use no-store status responses.

Display waiting for payment, verification pending, confirmed, expired, cancelled, refund pending or refunded from the authoritative state. Include the server timestamp and deadline for countdown rendering. Pending or unknown provider outcomes keep the original attempt visible and prevent another charge. Confirmed tickets remain accessible when rendering and delivery are delayed.

## Decisions required

Approve categories, capacities, seat map, prices and currency, promotion and per-buyer quotas, complimentary and administrative allocation rules, transfer rules, event cutoff, refund and resale rules, refund approvers, and the buyer identity and recovery flow. The owner approved a 15-minute hold, one unresolved payment attempt per booking, and refund review when a valid late settlement cannot be allocated. Cancellation rules and refund approvers still need confirmation. Provider-specific decisions are in [Payment reconciliation](PAYMENT_RECONCILIATION.md).

## Design and verification references

- [Concurrency control](CONCURRENCY_CONTROL.md) and [transaction management](TRANSACTION_MANAGEMENT.md)
- [State machines](STATE_MACHINES.md) and [failure scenarios](FAILURE_SCENARIOS.md)
- [Payment reconciliation](PAYMENT_RECONCILIATION.md) and [recovery procedures](RECOVERY_PROCEDURES.md)
- [Reliability testing and verified results](RELIABILITY_TESTING.md)
