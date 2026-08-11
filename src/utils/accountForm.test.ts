import { describe, expect, test } from 'vitest';
import { friendlyAuthError, validateAccountForm } from './accountForm';

describe('validateAccountForm', () => {
  test('asks for an email when it is empty', () => {
    expect(validateAccountForm('', 'longenough')).toBe('Please enter your email.');
  });

  test('rejects something that is not an email', () => {
    expect(validateAccountForm('not-an-email', 'longenough')).toBe(
      "That doesn't look like an email address.",
    );
  });

  test('requires passwords of at least 8 characters', () => {
    expect(validateAccountForm('mira@example.com', 'short')).toBe(
      'Passwords need at least 8 characters.',
    );
  });

  test('accepts a valid email and password', () => {
    expect(validateAccountForm('mira@example.com', 'longenough')).toBeNull();
  });

  test('trims whitespace before judging the email', () => {
    expect(validateAccountForm('  mira@example.com  ', 'longenough')).toBeNull();
  });
});

describe('friendlyAuthError', () => {
  test('sign-in failures blame the credentials in plain words', () => {
    expect(friendlyAuthError('signIn')).toBe("That email and password don't match.");
  });

  test('sign-up failures suggest the account may already exist', () => {
    expect(friendlyAuthError('signUp')).toBe(
      "Couldn't create the account — it may already exist. Try signing in instead.",
    );
  });
});
