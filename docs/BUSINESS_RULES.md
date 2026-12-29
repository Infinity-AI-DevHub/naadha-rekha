# Business rules

Event content, pricing and inventory require organizer approval. The countdown and demo checkout are disabled in production mode. Alerts require affirmative consent and count once per channel and normalized contact.

## Booking and payment target workflow

```mermaid
flowchart LR
  Select[Select approved pass] --> Reserve[Reserve available inventory]
  Reserve --> Pay[Pay via approved provider]
  Pay --> Verify[Verify provider event and reconcile amount]
  Verify --> Commit[Commit paid order and ticket issuance]
  Commit --> Deliver[Deliver ticket notification]
  Pay --> Expire[Release inventory on expiry or confirmed failure]
```

The diagram is a target workflow. Repeated webhook delivery must not issue duplicate tickets. Refund and entry policy require organizer approval.
