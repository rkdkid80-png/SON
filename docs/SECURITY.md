# Security and privacy

Uploads are size-limited, MIME-checked, decoded with Sharp pixel limits, and processed in memory. Source photos are not persisted. Generated skin PNGs are stored under DATA_DIR/skins. This initial release does not include OAuth2, user accounts, conversion history, automatic retention cleanup, rate limiting or an admin dashboard. Do not expose the HTTP API publicly until authentication and rate limiting are added. Never commit .env.
