# Deployment

```mermaid
flowchart LR
  User --> Nginx[Nginx TLS and compression]
  Nginx --> Next[Next.js web process]
  Next --> API[NestJS private process]
  API --> MySQL[(MySQL 8)]
  API -. planned .-> Redis[(Redis)]
```

Provision the approved host and private MySQL 8 database. Build a versioned artifact with the correct API origin. Run the migrations in staging and verify health and user flows. Go live only after completion of the security, data-handling, recovery and payment gates, as applicable, and explicit deployment authorization. Store the previous artifact for rollback. Assess database compatibility and prefer a forward fix over reversing a migration that contains customer records.

Use the [SEO launch configuration](SEO.md) to set the public canonical hostname and control indexing.
