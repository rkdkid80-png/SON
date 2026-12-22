# Security and privacy

- Photo uploads are size-limited, MIME-checked, decoded with Sharp pixel limits, and processed in memory. Source photos are not intentionally persisted.
- The conversion API has a small in-memory IP rate limit (8 requests per minute per process), a bounded tracker, upload limits and Helmet security headers.
- The rate limiter resets when the process restarts and is not a substitute for a shared production rate-limit store.
- There is no OAuth2, user account system, database, conversion history, automatic retention system, or authenticated admin dashboard yet.
- Do not expose the HTTP API publicly or treat this as a production multi-user service until authentication, persistent rate limiting, deployment controls and privacy review are completed.
- Avoid uploading sensitive photographs. Never commit .env or bot credentials.
