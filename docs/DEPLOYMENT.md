# Deployment

```mermaid
flowchart LR
  User --> Nginx[Nginx TLS and compression]
  Nginx --> Next[Next.js web process]
  Next --> API[NestJS private process]
  API --> MySQL[(MySQL 8)]
  API --> Redis[(Private Redis)]
```

Provision the approved host and private MySQL 8 database. Build a versioned artifact with the correct API origin. Run the migrations in staging and verify health and user flows. Go live only after completion of the security, data-handling, recovery and payment gates, as applicable, and explicit deployment authorization. Store the previous artifact for rollback. Assess database compatibility and prefer a forward fix over reversing a migration that contains customer records.

Use the [SEO launch configuration](SEO.md) to set the public canonical hostname and control indexing.

Apply the [security release gate](SECURITY.md#release-gate) to the exact release artifact. Missing mandatory evidence blocks deployment. Record staging verification and owner authorization in the release record.

### NR-005 rate-limit staging gate

Verify the exact API ingress route through the edge and any Next.js proxy. At the public ingress, overwrite caller-controlled forwarding metadata using a verified client address. Verify API access from trusted proxy peers and deny direct public access. Send requests from independent networks and confirm distinct buckets, verify forged forwarding metadata cannot change a bucket, and verify responses retain `Retry-After` and `Cache-Control: no-store`.

Verify all API replicas share the Redis primary and key secret. Exercise TLS and the restricted ACL, Redis failover and recovery, memory pressure with an eviction policy that preserves live quota keys, and concurrent traffic through multiple replicas. Measure Redis latency, 429 and 503 rates, key cardinality and normal traffic from shared networks. Tune signup and attribution caps against legitimate event traffic and validate edge bot and DDoS controls before release. Alert on elevated 503 rates because the API health endpoint intentionally checks MySQL independently of Redis.
