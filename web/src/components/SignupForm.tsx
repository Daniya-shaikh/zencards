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
    if (valid) {
      // Continue on the sign-up page, with the email already filled in.
      window.location.hash = `#/register?email=${encodeURIComponent(email.trim())}`;
    } else {
      setNote('Please enter a valid email address.');
    }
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
