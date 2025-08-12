import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuthenticationStatus, useSignInEmailPassword, useSignUpEmailPassword, useUserDisplayName } from '@nhost/react';

export default function AuthPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthenticationStatus();
  const userDisplayName = useUserDisplayName();

  const { signInEmailPassword, isLoading: signingIn, error: signInError } = useSignInEmailPassword();
  const { signUpEmailPassword, isLoading: signingUp, error: signUpError } = useSignUpEmailPassword();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (isAuthenticated) {
    if (typeof window !== 'undefined') router.replace('/');
    return <div>Signed in as {userDisplayName}. Redirecting...</div>;
  }

  return (
    <div style={{ maxWidth: 420, margin: '64px auto', padding: 24, border: '1px solid #ddd', borderRadius: 8 }}>
      <h1>Nhost Auth</h1>
      <label>Email</label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 12 }}
      />
      <label>Password</label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 12 }}
      />
      <div style={{ display: 'flex', gap: 12 }}>
        <button
          onClick={async () => {
            const { isSuccess } = await signInEmailPassword({ email, password });
            if (isSuccess) router.push('/');
          }}
          disabled={signingIn}
        >
          Sign In
        </button>
        <button
          onClick={async () => {
            const { isSuccess } = await signUpEmailPassword({ email, password });
            if (isSuccess) router.push('/');
          }}
          disabled={signingUp}
        >
          Sign Up
        </button>
      </div>
      {signInError && <p style={{ color: 'red' }}>{signInError.message}</p>}
      {signUpError && <p style={{ color: 'red' }}>{signUpError.message}</p>}
    </div>
  );
}