# Security design

Prelaunch validates public request payloads, limits body size, applies Helmet and avoids public contact exports. Database credentials and notification data are private. Production launch requires Redis rate limiting, web CSP, a strict origin policy, verified HTTPS and privacy/retention approval. Public analytics can be inflated and should be treated as directional until hardened.

## Target organizer authentication

```mermaid
flowchart LR
  Login --> Verify[Argon2id password check]
  Verify --> Session[JWT and HttpOnly refresh cookie]
  Session --> Guard[NestJS guard checks RBAC]
  Session --> Rotate[Rotate refresh token and detect reuse]
  Rotate --> Revoke[Revoke token family if reused]
```

Enable CSRF controls for cookie-authenticated writes. Define the RSA-2048 use and key lifecycle before adoption. Verify applicable PCI DSS obligations with the merchant and use the gateway for sensitive card data. On suspected compromise isolate the affected environment, preserve logs, revoke affected credentials and notify the project owner.
