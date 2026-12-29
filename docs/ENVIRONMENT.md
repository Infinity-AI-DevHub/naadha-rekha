# Environments

Use separate databases, credentials and payment accounts for development, staging and production. Use [.env.example](../.env.example) as a template and configure actual values through the shell or deployment secret store. `DATABASE_URL` is required by the API. `API_HOST` and `API_PORT` set its listener. `API_ORIGIN` configures the web rewrite at build time. Never share secrets in issues or logs.
