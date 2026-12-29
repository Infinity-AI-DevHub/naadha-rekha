# Environments

Use separate databases, credentials and payment accounts for development, staging and production. Use [.env.example](../.env.example) as a template and configure actual values through the shell or deployment secret store. `DATABASE_URL` is required by the API. `API_HOST` and `API_PORT` set its listener. `API_ORIGIN` configures the web rewrite at build time. Never share secrets in issues or logs.

`NEXT_PUBLIC_SITE_URL` is the validated HTTPS origin for canonical metadata and social previews. `SITE_INDEXABLE` defaults to `false`. Set both at build time. See [SEO configuration](SEO.md).

## Prelaunch rate limiting

- The API requires `REDIS_URL` and `RATE_LIMIT_KEY_SECRET`. Use an environment-specific private Redis endpoint and a randomly generated 32-byte value encoded as 64 hex characters. All API replicas in an environment must share the same Redis datastore and HMAC secret. Rotation starts fresh quota windows. Use `rediss://` for remote TLS connections.
- `TRUSTED_PROXY_IPS` is optional and accepts a comma-separated list of exact IPv4 or IPv6 addresses. With an empty list the API uses the socket peer, so requests through a local shared development proxy share a bucket. For a deployed proxy, authorize only controlled peers after verifying the forwarding chain and blocking direct public API access.
- Restrict Redis credentials to the `naada:prelaunch:rate:v1:*` key prefix and the script and counter operations `EVAL`, `GET`, `SET`, `PTTL` and `INCR`. Use database 0 for the minimal ACL. Verify the provider's auth, TLS and script constraints in staging and use a dedicated or suitably isolated datastore.
