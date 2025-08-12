All frontend data access uses GraphQL queries, mutations, and subscriptions via Apollo Client. No REST calls are made from the frontend.

- Chat list: `GET_CHATS`
- Create chat: `CREATE_CHAT`
- Messages: `GET_MESSAGES`, `MESSAGES_SUBSCRIPTION`
- Send message: `SEND_USER_MESSAGE`, then call Hasura Action `CALL_SEND_MESSAGE_ACTION`