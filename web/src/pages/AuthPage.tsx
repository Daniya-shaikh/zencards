import { useState, type FormEvent } from 'react';
import { api, ApiError } from '../api';
import { useAuth } from '../auth';
import logo from '../assets/zencards-logo.svg';

interface Props {
  mode: 'login' | 'register';
  notice?: string;
}

export default function AuthPage({ mode, notice }: Props) {
  const { setUser } = useAuth();
  const isRegister = mode === 'register';

  // The landing page sends the email along: #/register?email=someone@example.com
  const prefill = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('email') ?? '';
  const [email, setEmail] = useState(prefill);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setProblems([]);
    try {
      const user = isRegister ? await api.register(email, name, password) : await api.login(email, password);
      setUser(user);
      window.location.hash = '#/board';
    } catch (err) {
      if (err instanceof ApiError) setProblems(err.details.length > 0 ? err.details : [err.message]);
      else setProblems(['Something went wrong.']);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="bar">
        <a className="logo" href="#" aria-label="Zencards home">
          <img src={logo} alt="Zencards" />
        </a>
        <span />
        <a className="btn ghost ripple login" href="#">Back to home</a>
      </header>
      <main className="authpage">
        <form className="authcard cardform" onSubmit={handleSubmit} noValidate>
          <h1>{isRegister ? 'Create your account' : 'Log in'}</h1>
          {notice && <p className="sub">{notice}</p>}
          {isRegister && (
            <label>
              Name (optional)
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={100} />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoFocus={!prefill} />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              autoFocus={prefill !== ''}
            />
            {isRegister && <small>At least 10 characters.</small>}
          </label>
          {problems.length > 0 && (
            <ul className="problems" role="alert">
              {problems.map((p) => <li key={p}>{p}</li>)}
            </ul>
          )}
          <button className="btn ripple" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          </button>
          <p className="switch">
            {isRegister ? (
              <>Already have an account? <a href="#/login">Log in</a></>
            ) : (
              <>New here? <a href="#/register">Create an account</a></>
            )}
          </p>
        </form>
      </main>
    </>
  );
}
