# Incident response

NR-005. Assign primary and backup responders, finance and privacy contacts, payment provider escalation and an out-of-band communication channel before launch. Exercise this runbook in staging and record who can disable checkout, refund and scanner access.

1. **Triage.** Page the on-call owner for inventory drift, unexpected issuance, unexplained settlement, elevated webhook failures, credential reuse, anomalous refunds, duplicate admissions or suspected data disclosure. Record time, affected systems, environment, artifact revision and known customer impact.
2. **Contain.** Protect customers and inventory first. Isolate affected components and pause affected writes or issuance when integrity is uncertain. Preserve host, audit and provider evidence under restricted access. Revoke affected sessions and tokens and rotate compromised credentials with the provider or secret-store operator.
3. **Investigate.** Correlate audit records, gateway settlement, orders, reservations and admissions. Identify scope and root cause, reconcile unmatched entries and record approved refund or ticket dispositions. Keep sensitive details in the restricted incident record.
4. **Notify.** Have the owner and privacy lead assess regulatory, contractual and customer notifications, applicable deadlines and provider reporting obligations. Keep a decision and communications timeline.
5. **Recover.** Deploy a verified fix with owner authorization. Restore from tested encrypted backups when needed, verify authorization, reconcile inventory and money, and verify outstanding tickets and admissions before reopening. Monitor recurrence.
6. **Follow up.** Update the threat model and security evidence, assign corrective actions and deadlines, and verify their completion. Update the [disaster recovery plan](DISASTER_RECOVERY.md) with restore and reconciliation evidence.
