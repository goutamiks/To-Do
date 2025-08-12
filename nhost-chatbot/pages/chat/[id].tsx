import { useRouter } from 'next/router';
import { RequireAuth } from '@/components/RequireAuth';
import { ChatView } from '@/components/ChatView';

export default function ChatPage() {
  const router = useRouter();
  const { id } = router.query;

  if (!id || typeof id !== 'string') return null;
  return (
    <RequireAuth>
      <div style={{ maxWidth: 800, margin: '32px auto', padding: 16 }}>
        <ChatView chatId={id} />
      </div>
    </RequireAuth>
  );
}