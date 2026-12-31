import logo from '../assets/zencards-logo.svg';

export default function Header() {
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
      <a className="btn ripple login" href="#">Log in</a>
    </header>
  );
}
