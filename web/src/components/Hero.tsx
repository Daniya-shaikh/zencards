import phone from '../assets/hero-phone.webp';
import SignupForm from './SignupForm';

export default function Hero() {
  return (
    <div className="hero">
      <div>
        <h1>Your team’s work, laid out calmly.</h1>
        <p className="lead">
          Zencards is a shared task board for small teams. Make columns, fill them with cards, and
          watch teammates’ changes appear as they happen, on the web and on your phone.
        </p>
        <SignupForm />
      </div>
      <div className="shot">
        <img
          src={phone}
          width={760}
          height={932}
          alt="The Zencards app on a phone, showing an inbox, tasks, team chat and files in one workspace"
        />
      </div>
    </div>
  );
}
