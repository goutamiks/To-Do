import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useSubscription } from '@apollo/client';
import { CALL_SEND_MESSAGE_ACTION, GET_MESSAGES, MESSAGES_SUBSCRIPTION, SEND_USER_MESSAGE } from '@/graphql/operations';

export function ChatView({ chatId }: { chatId: string }) {
  const { data: initialData } = useQuery(GET_MESSAGES, { variables: { chatId } });
  const { data: subData } = useSubscription(MESSAGES_SUBSCRIPTION, { variables: { chatId } });

  const [sendUserMessage] = useMutation(SEND_USER_MESSAGE);
  const [callAction] = useMutation(CALL_SEND_MESSAGE_ACTION);

  const messages = useMemo(() => subData?.messages || initialData?.messages || [], [subData, initialData]);

  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const content = input.trim();
    setInput('');
    setPending(true);
    try {
      await sendUserMessage({ variables: { chatId, content } });
      await callAction({ variables: { chatId, content } });
    } finally {
      setPending(false);
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [input]);

  return (
    <div>
      <div style={{ minHeight: 300, border: '1px solid #ddd', padding: 12, borderRadius: 8, marginBottom: 12 }}>
        {messages.map((m: any) => (
          <div key={m.id} style={{ marginBottom: 8 }}>
            <strong>{m.role === 'assistant' ? 'Assistant' : 'You'}:</strong> {m.content}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={pending ? 'Waiting for reply…' : 'Type a message'}
          disabled={pending}
          style={{ flex: 1 }}
        />
        <button onClick={send} disabled={pending}>Send</button>
      </div>
    </div>
  );
}