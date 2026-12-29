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

## Engineering policy

Apply Security and Privacy by Design, Defense in Depth, Zero Trust, Secure by Default and Least Privilege from design through retirement. Use OWASP ASVS Level 2 as the verification baseline and select higher-assurance controls where the threat model justifies them, especially for payment, refunds and privileged operations. Map applicable requirements and evidence to the version used for release. Use the OWASP web and API Top 10 as threat inputs. [ASVS](https://owasp.org/www-project-application-security-verification-standard/) · [OWASP Top 10](https://top10.owasp.org/2025/) · [API Security Top 10](https://api-security.owasp.org/)

Before implementing security-sensitive work, inventory assets and data flows, identify trust boundaries, update the [threat model](THREAT_MODEL.md), assign risk and control owners, and define tests and fail-safe behavior. Review each feature for security, run applicable automated checks and document evidence before completing it. Escalate conflicting requirements to the owner before implementation. Track residual risks, new advisories and control effectiveness throughout operation.

### Application and platform controls

- Treat all browser input, forwarded headers, identifiers and provider data as untrusted. Enforce schemas with field allowlists, size and type bounds, parameterized queries, context-specific output encoding and resource-level authorization at every protected endpoint. Assign fields explicitly and avoid unsafe object merges, deserialization, shell invocation and filesystem paths. If uploads become necessary, isolate storage, bound size, verify type and scan before release. Allowlist redirect destinations and outbound connections. Configure the edge and origin consistently for HTTP framing, request size, timeouts and connection limits.
- Enforce TLS, verified HSTS, a tested restrictive CSP, secure headers and same-origin access by default. Allow only approved exact origins where cross-origin access is required. Require CSRF protection for cookie-authenticated writes. For private booking, payment and account responses, use private access controls and `Cache-Control: no-store` across proxies and CDNs. Keep sensitive data out of browser storage, error details, source maps, public assets and telemetry.
- Use Argon2id with reviewed cost settings, privileged MFA, generic authentication and recovery responses, expiring single-use recovery, secure HttpOnly cookies with appropriate SameSite policy, session renewal at authentication and privilege changes, idle and absolute expiry, refresh rotation with reuse detection, and prompt server-side revocation. Verify event and resource scope alongside roles. Require step-up authentication for sensitive actions.
- Layer Redis-backed account and network throttling with edge DDoS protection, adaptive bot challenges, per-customer reservation limits and alerting. Test legitimate traffic through shared networks and define degraded behavior on Redis failure. Trusted proxy configuration must prevent spoofed client identity.
- Inventory personal data, legal basis, purpose, processors, transfers, access and retention. Implement consent and rights workflows where applicable, minimize fields and restrict access. Encrypt data in transit and at rest as appropriate, manage and rotate keys separately, and address deletion and restore of expired data. Have the owner verify applicable Sri Lankan PDPA provisions and any other jurisdictional obligations against current official guidance before launch. [Sri Lanka Data Protection Authority](https://www.dpa.gov.lk/faqs)
- Isolate credentials and datasets by environment. Use managed secrets, restricted network ingress and egress, private services, least-privilege database accounts and non-privileged processes. Maintain automated security updates, encrypted backups and tested restores. Restrict dependencies and third-party scripts, especially around checkout. Apply supply-chain and release checks in [Security testing](SECURITY_TESTING.md).

### Release gate

NR-005 requires recorded security review and verified staging evidence for all applicable controls. Block release for exposed secrets, unresolved high or critical findings, broken authorization, payment integrity failures or inventory inconsistencies. Require an independent security assessment and authorized penetration test before the first production release of payments or ticketing, and record remediation and retest evidence. Require owner authorization and retain the exact artifact, verification results and reviewer sign-offs. Review [payment security](PAYMENT_SECURITY.md), [audit logging](SECURITY_AUDIT_LOG.md) and [incident response](INCIDENT_RESPONSE.md).

## NR-005 prelaunch controls

The API requires JSON and strict field allowlists for signup and attribution. Cross-site browser writes marked by Fetch Metadata are denied. This signal is an additional browser boundary and application rate limiting and staging edge defenses address separate parts of scripted abuse. The API returns no-store and no-referrer headers, caps request bodies at 4 KiB, uses 15-second request receipt and 30-second socket inactivity timeouts, and leaves Swagger disabled in production. Requests log a server-generated ID, method, matched route template, status and duration. Unexpected application failures return a generic 500 response. Platform alerting and restricted diagnostic correlation remain open. The Fastify version in the lockfile supports the logging switch used here and emits a deprecation warning. Revisit it when adopting the next Fastify major version.
