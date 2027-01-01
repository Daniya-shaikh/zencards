import logo from '../assets/zencards-logo.svg';
import { useAuth } from '../auth';

export default function Header() {
  const { user, loading } = useAuth();
  return (
    <header className="bar">
      <a className="logo" href="#" aria-label="Zencards home">
        <img src={logo} alt="Zencards" />
      </a>
      <nav className="nav" aria-label="Main">
        <a className="ripple" href="#features">Features</a>
        <a className="ripple" href="#insights">Solutions</a>
        <a className="ripple" href="#guide">Guide</a>
      </nav>
      {loading ? (
        <span />
      ) : user ? (
        <a className="btn ripple login" href="#/board">Open board</a>
      ) : (
        <a className="btn ripple login" href="#/login">Log in</a>
      )}
    </header>
  );
}
