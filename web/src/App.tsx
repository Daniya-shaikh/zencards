import Header from './components/Header';
import Hero from './components/Hero';
import TryBoard from './components/TryBoard';
import Features from './components/Features';
import CallToAction from './components/CallToAction';
import Footer from './components/Footer';
import BoardPage from './pages/BoardPage';
import { useRipple } from './hooks/useRipple';
import { useHashRoute } from './hooks/useHashRoute';

export default function App() {
  useRipple();
  const route = useHashRoute();

  if (route.startsWith('#/board')) return <BoardPage />;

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
