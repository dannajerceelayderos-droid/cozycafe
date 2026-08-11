/** Client-side checks and friendly wording for the cloud-save account form. */

export type AuthFlow = 'signIn' | 'signUp';

/** Returns a message to show the player, or null when the form is fine to submit. */
export function validateAccountForm(email: string, password: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your email.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "That doesn't look like an email address.";
  if (password.length < 8) return 'Passwords need at least 8 characters.';
  return null;
}

/** The server rejected the sign-in/sign-up; say so without technical detail. */
export function friendlyAuthError(flow: AuthFlow): string {
  return flow === 'signIn'
    ? "That email and password don't match."
    : "Couldn't create the account — it may already exist. Try signing in instead.";
}
