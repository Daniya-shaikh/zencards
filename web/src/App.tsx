import Header from './components/Header';
import Hero from './components/Hero';
import TryBoard from './components/TryBoard';
import Features from './components/Features';
import CallToAction from './components/CallToAction';
import Footer from './components/Footer';
import AuthPage from './pages/AuthPage';
import BoardPage from './pages/BoardPage';
import { useAuth } from './auth';
import { useRipple } from './hooks/useRipple';
import { useHashRoute } from './hooks/useHashRoute';

export default function App() {
  useRipple();
  const route = useHashRoute();
  const { user, loading } = useAuth();

  if (route.startsWith('#/board')) {
    if (loading) return <p className="sub" style={{ padding: 32 }}>Loading…</p>;
    // Only logged-in people see the board.
    return user ? <BoardPage /> : <AuthPage mode="login" notice="Please log in to see your board." />;
  }
  if (route.startsWith('#/login')) return <AuthPage mode="login" />;
  if (route.startsWith('#/register')) return <AuthPage mode="register" />;

  return (
    <>
      <Header />
      <main>
        <Hero />
        <TryBoard />
        <Features />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
