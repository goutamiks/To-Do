import Link from 'next/link';
import { useMutation, useQuery } from '@apollo/client';
import { CREATE_CHAT, GET_CHATS } from '@/graphql/operations';
import { useState } from 'react';

export function ChatList() {
  const { data, loading, error } = useQuery(GET_CHATS);
  const [createChat] = useMutation(CREATE_CHAT, {
    refetchQueries: [{ query: GET_CHATS }],
  });
  const [title, setTitle] = useState('New Chat');

  if (loading) return <div>Loading chats...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <button onClick={() => createChat({ variables: { title } })}>Create</button>
      </div>
      <ul>
        {data?.chats?.map((chat: any) => (
          <li key={chat.id} style={{ marginBottom: 8 }}>
            <Link href={`/chat/${chat.id}`}>{chat.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}