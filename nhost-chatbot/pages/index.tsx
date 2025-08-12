import Link from 'next/link';
import { RequireAuth } from '@/components/RequireAuth';
import { ChatList } from '@/components/ChatList';
import { useSignOut, useUserDisplayName } from '@nhost/react';

export default function HomePage() {
  const { signOut } = useSignOut();
  const userDisplayName = useUserDisplayName();

  return (
    <RequireAuth>
      <div style={{ maxWidth: 800, margin: '32px auto', padding: 16 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2>Chats</h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span>{userDisplayName}</span>
            <Link href="/auth">Auth</Link>
            <button onClick={() => signOut()}>Sign out</button>
          </div>
        </header>
        <ChatList />
      </div>
    </RequireAuth>
  );
}