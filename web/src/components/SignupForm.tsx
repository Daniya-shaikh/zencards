import { useState, type FormEvent } from 'react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function SignupForm() {
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [hasError, setHasError] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const valid = EMAIL_PATTERN.test(email.trim());
    setHasError(!valid);
    setNote(
      valid
        ? 'Thanks! Sign-up isn’t connected yet, this page is a preview.'
        : 'Please enter a valid email address.',
    );
  }

  return (
    <>
      <form className="signup" onSubmit={handleSubmit} noValidate>
        <input
          type="email"
          name="email"
          placeholder="Email"
          aria-label="Email address"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button className="btn ripple go" type="submit">Sign up - it’s free!</button>
      </form>
      <p className={hasError ? 'note err' : 'note'} role="status">{note}</p>
    </>
  );
}
