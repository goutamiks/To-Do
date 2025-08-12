import { gql } from '@apollo/client';

export const GET_CHATS = gql/* GraphQL */ `
  query GetChats {
    chats(order_by: { created_at: desc }) {
      id
      title
      created_at
      messages_aggregate(limit: 1, order_by: { created_at: desc }) {
        aggregate { count }
        nodes { id content role created_at }
      }
    }
  }
`;

export const CREATE_CHAT = gql/* GraphQL */ `
  mutation CreateChat($title: String!) {
    insert_chats_one(object: { title: $title }) { id title created_at }
  }
`;

export const GET_MESSAGES = gql/* GraphQL */ `
  query GetMessages($chatId: uuid!) {
    messages(where: { chat_id: { _eq: $chatId } }, order_by: { created_at: asc }) {
      id
      role
      content
      created_at
    }
  }
`;

export const MESSAGES_SUBSCRIPTION = gql/* GraphQL */ `
  subscription MessagesSub($chatId: uuid!) {
    messages(where: { chat_id: { _eq: $chatId } }, order_by: { created_at: asc }) {
      id
      role
      content
      created_at
    }
  }
`;

export const SEND_USER_MESSAGE = gql/* GraphQL */ `
  mutation SendUserMessage($chatId: uuid!, $content: String!) {
    insert_messages_one(object: { chat_id: $chatId, role: "user", content: $content }) {
      id
    }
  }
`;

export const CALL_SEND_MESSAGE_ACTION = gql/* GraphQL */ `
  mutation CallSendMessage($chatId: uuid!, $content: String!) {
    sendMessage(chat_id: $chatId, content: $content) {
      reply
    }
  }
`;