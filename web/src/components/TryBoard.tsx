import { useState } from 'react';
import type { BoardCard } from '../types';
import { palette } from '../theme';

const COLUMNS = ['To do', 'Doing', 'Done'];

const START_CARDS: BoardCard[] = [
  { id: 1, title: 'Write onboarding email', color: palette.plum, column: 0, important: false, due: 'Fri' },
  { id: 2, title: 'Design the board page', color: palette.slate, column: 1, important: true, due: 'Mon' },
  { id: 3, title: 'Fix login on phone', color: palette.maroon, column: 0, important: true, due: 'Wed' },
  { id: 4, title: 'Set up the database', color: palette.olive, column: 2, important: false, due: 'Done' },
  { id: 5, title: 'Pick the team colors', color: palette.mustard, column: 1, important: false, due: 'Tue', darkText: true },
];

export default function TryBoard() {
  const [cards, setCards] = useState<BoardCard[]>(START_CARDS);

  const moveCard = (id: number) =>
    setCards((all) => all.map((c) => (c.id === id ? { ...c, column: (c.column + 1) % COLUMNS.length } : c)));

  const toggleStar = (id: number) =>
    setCards((all) => all.map((c) => (c.id === id ? { ...c, important: !c.important } : c)));

  return (
    <div className="try" id="guide">
      <h2>Try a board</h2>
      <p className="sub">Move cards along and star the important ones, just like in the app.</p>
      <div className="board" aria-label="Try a sample board">
        <h2 style={{ fontSize: 15, textAlign: 'left', color: 'var(--muted)', fontWeight: 500, letterSpacing: 0 }}>
          Launch week
        </h2>
        <div className="cols">
          {COLUMNS.map((name, index) => {
            const items = cards.filter((c) => c.column === index);
            return (
              <div className="col" key={name}>
                <h3>
                  <span>{name}</span>
                  <span>{items.length}</span>
                </h3>
                {items.map((c) => (
                  <div className={c.darkText ? 'card dark' : 'card'} style={{ background: c.color }} key={c.id}>
                    {c.title}
                    <div className="row">
                      <small>{c.due}</small>
                      <span>
                        <button
                          onClick={() => toggleStar(c.id)}
                          aria-label={`Mark ${c.title} important`}
                          aria-pressed={c.important}
                        >
                          {c.important ? '★' : '☆'}
                        </button>{' '}
                        <button onClick={() => moveCard(c.id)} aria-label={`Move ${c.title} to the next column`}>
                          →
                        </button>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <p className="hint">Press the arrow to move a card, or the star to mark it important.</p>
      </div>
      <div style={{ textAlign: 'center', marginTop: 24 }}>
        <a className="btn ripple" href="#/board">Open your real board</a>
      </div>
    </div>
  );
}
