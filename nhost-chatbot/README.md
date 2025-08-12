### Nhost + Hasura + n8n Chatbot

- Email sign-in/sign-up via Nhost Auth
- GraphQL-only frontend via Apollo (queries, mutations, subscriptions)
- Hasura Action `sendMessage` hits n8n webhook, which calls OpenRouter and saves assistant message back

## Configure env

Copy `.env.example` to `.env.local` and fill with your Nhost project info.

## Install & run

```bash
npm install
npm run dev
```

## Hasura: Tables and permissions

Tables:
- `public.chats(id uuid pk, user_id uuid, title text, created_at timestamptz)`
- `public.messages(id uuid pk, chat_id uuid fk -> chats.id, user_id uuid, role text, content text, created_at timestamptz)`

Permissions (role `user`):
- `chats`: select/insert/update/delete with check `{ user_id: { _eq: X-Hasura-User-Id } }`. Insert presets: `user_id: X-Hasura-User-Id`.
- `messages`: select where `{ chat: { user_id: { _eq: X-Hasura-User-Id } } }`; insert check same; insert presets: `user_id: X-Hasura-User-Id`.

## Hasura Action

Action `sendMessage(chat_id: uuid!, content: String!): { reply: String! }`
- Webhook: your n8n webhook URL
- Permissions: allow role `user`
- Forward client headers enabled

## n8n workflow (see `n8n/workflows/sendMessage.json`)
Steps:
1. Webhook receives `{ input: { chat_id, content }, session_variables }` from Hasura
2. Validate chat ownership with Hasura GraphQL (use `x-hasura-user-id` from `session_variables`)
3. Call OpenRouter with your API key (n8n credential)
4. Insert assistant message via Hasura GraphQL as the user (forward `x-hasura-role: user` and `x-hasura-user-id`)
5. Respond `{ reply }` to webhook

## Frontend flow
- Create chat (mutation)
- Send message (mutation), then call `sendMessage` action
- Messages stream in via subscription

## Notes
- All frontend calls are GraphQL. No REST calls.
- External API calls are done inside n8n only.