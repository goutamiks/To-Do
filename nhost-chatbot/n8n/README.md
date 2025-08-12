Import `workflows/sendMessage.json` into n8n.

Required environment variables and credentials:
- `HASURA_GRAPHQL_ENDPOINT`: your Hasura GraphQL URL (e.g. `https://<subdomain>.<region>.nhost.run/v1/graphql`)
- Credential `httpHeaderAuth`: optional if you instead pass headers directly in node; here, headers are constructed inline.
- Credential `openRouterApi`: an HTTP Header Auth credential with `Authorization: Bearer <OPENROUTER_KEY>`.

Ensure the webhook URL used in Hasura Action matches the n8n Webhook node public URL.