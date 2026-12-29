# Payment reconciliation

NR-004 provider-independent design. The owner identified Commercial Bank as the intended gateway and reported that merchant registration has not started. The specific hosted checkout product, sandbox and merchant capabilities, refund policy and credential procedures still require confirmation.

```mermaid
sequenceDiagram
  participant Buyer
  participant API
  participant DB as MySQL
  participant Worker
  participant Gateway
  Buyer->>API: Initiate payment with scoped operation key
  API->>DB: Commit attempt and outbox
  Worker->>Gateway: Create hosted checkout using durable reference
  Gateway-->>Worker: Checkout status or timeout
  Worker->>DB: Record result or unknown outcome
  Gateway->>API: Provider notification
  API->>DB: Commit verified inbox receipt
  API-->>Gateway: Acknowledge per provider contract
  Worker->>Gateway: Query authoritative transaction when needed
  Worker->>DB: Atomically settle or record financial exception
  Buyer->>API: Retrieve owned booking status
```

Use official signing and replay rules for the selected provider and verify the required original representation before accepting an event. Persist unique merchant/provider event identity, normalized result, receipt time and audit metadata. Restrict retention and access for any required raw payload. Authenticate before acknowledgement and acknowledge only after durable recording, according to the provider protocol.

Validate merchant, transaction, attempt and booking identifiers, amount, currency and status. Bind immutable financial effects to unique provider references. Record duplicate successful attempts, mismatches, unknown outcomes, unlinked transactions, chargebacks and reversals separately. Reconcile ambiguous statuses by provider inquiry or statement rather than using timestamp order alone. Do not reuse a new external reference to retry an ambiguous charge or refund.

Run incremental polling with overlap and durable checkpoints, plus periodic settlement comparisons for captures, disputed/reversed transactions and refunds. Compare booking state, inventory, reservations, ticket counts and financial records in both directions. Assign exception owner and SLA. Automatic actions require authoritative evidence and a transition allowed by policy. For ambiguous money or stock, freeze the affected action, notify authorized staff and record evidence, approvals and customer communications. Never erase original financial history during remediation.
