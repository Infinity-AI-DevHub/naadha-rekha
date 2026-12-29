# Security audit logging

NR-003, NR-004 and NR-005. Define an append-only audit trail with restricted writers and a separately protected retention sink. Approval of retention, access roles and operational ownership is pending.

Record UTC time, event type, outcome, reason code, correlation ID, opaque actor and resource IDs, and event scope where relevant. Cover authentication and recovery, revocation and permission changes, organizer actions and exports, reservation and expiry, payment attempts and confirmation, reconciliation, refunds, issuance and revocation, scan outcomes, suspicious activity and security-sensitive configuration changes.

Write audit or durable outbox records atomically with sensitive state transitions. Use idempotent delivery, monitor backlog and ingestion gaps, and restrict audit access and exports. Protect archived records against tampering, track reader and administrator access, test restoration, and define retention and legal hold. Exclude credentials, raw tokens, cookies, card data, signing material, raw webhook bodies, contacts and other sensitive personal information. Test redaction and alerts with synthetic data.

## Security decisions and evidence

| Date | Task | Record |
| --- | --- | --- |
| 2026-12-29 | NR-005 | Documented lifecycle policy, threat boundaries, payment and admission requirements, audit event coverage and release criteria. Audit storage, monitoring and staging verification remain open. |
| 2026-12-29 | NR-005 | Restricted request telemetry to generated IDs, matched route templates, method, status and duration. Access telemetry does not yet implement the durable domain audit trail. |
| 2026-12-29 | NR-005 | Added prelaunch rate-limit responses to existing route/status telemetry. Redis stores HMAC-derived keys with short expiry and no raw addresses. Threshold alerting remains a staging gate. |
