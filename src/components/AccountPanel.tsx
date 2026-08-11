import { useState } from 'react';
import { useAuthActions } from '@convex-dev/auth/react';
import { useConvexAuth, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { sfx } from '../utils/audio';
import { friendlyAuthError, validateAccountForm, type AuthFlow } from '../utils/accountForm';

/** Cloud-save account modal on the main menu: sign in / create account / sign out. */
export default function AccountPanel({ onClose }: { onClose: () => void }) {
  const { isAuthenticated } = useConvexAuth();
  const { signIn, signOut } = useAuthActions();
  const viewer = useQuery(api.users.viewer, isAuthenticated ? {} : 'skip');
  const [flow, setFlow] = useState<AuthFlow>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validateAccountForm(email, password);
    if (problem) { setError(problem); return; }
    setBusy(true);
    setError(null);
    try {
      await signIn('password', { email: email.trim(), password, flow });
      sfx.happy();
      setEmail('');
      setPassword('');
    } catch {
      setError(friendlyAuthError(flow));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal panel grain" onClick={(e) => e.stopPropagation()}>
        <button className="modal-x" onClick={onClose}>✕</button>
        <h2 className="modal-title">☁️ Cloud Save</h2>

        {isAuthenticated ? (
          <div className="account-signedin">
            <p className="account-hint">
              Signed in as <strong>{viewer?.email ?? '…'}</strong>
            </p>
            <p className="account-hint">
              Your café is saved to the cloud automatically — sign in on any device to keep playing.
            </p>
            <button
              className="btn"
              onClick={() => { sfx.click(); void signOut(); }}
            >
              👋 Sign out
            </button>
          </div>
        ) : (
          <form className="account-form" onSubmit={submit}>
            <p className="account-hint">
              {flow === 'signIn'
                ? 'Welcome back! Sign in to bring your café to this device.'
                : 'Create an account to keep your café safe and play on any device.'}
            </p>
            <input
              type="email"
              placeholder="Email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password (8+ characters)"
              autoComplete={flow === 'signIn' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p className="account-error">{error}</p>}
            <button className="btn primary" type="submit" disabled={busy}>
              {busy ? '…' : flow === 'signIn' ? '🔑 Sign in' : '🌱 Create account'}
            </button>
            <button
              type="button"
              className="account-switch"
              onClick={() => { setError(null); setFlow(flow === 'signIn' ? 'signUp' : 'signIn'); }}
            >
              {flow === 'signIn' ? 'New here? Create an account' : 'Already have one? Sign in'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
