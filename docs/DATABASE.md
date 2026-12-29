# Database

```mermaid
erDiagram
  TicketAlert {
    string channel PK
    string contact PK
    string source
    string consent
    datetime createdAt
  }
  CampaignCount {
    string source PK
    string event PK
    int count
  }
```

These are independent tables. Signup creation and attribution use one transaction. A unique channel/contact key prevents duplicate attribution from concurrent requests. Queries use Prisma and parameterized SQL. Apply versioned migrations to the intended environment only. Booking, payment, ticket and outbox models remain pending.
