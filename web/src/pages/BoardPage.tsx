import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, type ApiCard, type CardInput, type ColumnId } from '../api';
import CardForm, { COLUMN_NAMES } from '../components/CardForm';
import { useAuth } from '../auth';
import logo from '../assets/zencards-logo.svg';

const COLUMN_ORDER: ColumnId[] = ['todo', 'doing', 'done'];
const EMPTY: CardInput = { title: '', description: '', column: 'todo', important: false, dueDate: null };

// "2026-12-24T00:00:00.000Z" -> "2026-12-24"
const dateOnly = (iso: string | null) => (iso ? iso.slice(0, 10) : null);

const toInput = (c: ApiCard, changes: Partial<CardInput> = {}): CardInput => ({
  title: c.title,
  description: c.description,
  column: c.column,
  important: c.important,
  dueDate: dateOnly(c.dueDate),
  ...changes,
});

// 'new' means the add form is open. A number is the id of the card being edited.
type Editing = 'new' | number | null;

export default function BoardPage() {
  const { user, setUser, logout } = useAuth();
  const [cards, setCards] = useState<ApiCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [editing, setEditing] = useState<Editing>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  // If the session has ended (401), go back to the login screen. Otherwise show the message.
  const describe = useCallback(
    (err: unknown): string => {
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
        return 'Please log in again.';
      }
      return err instanceof ApiError ? err.message : 'Something went wrong.';
    },
    [setUser],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setCards(await api.list());
      setPageError('');
    } catch (err) {
      setPageError(describe(err));
    } finally {
      setLoading(false);
    }
  }, [describe]);

  useEffect(() => {
    void load();
  }, [load]);

  // Runs one request, then refreshes the list from the server's answer.
  async function save(input: CardInput) {
    setBusy(true);
    setProblems([]);
    try {
      if (editing === 'new') {
        const created = await api.create(input);
        setCards((all) => [...all, created]);
      } else if (typeof editing === 'number') {
        const updated = await api.update(editing, input);
        setCards((all) => all.map((c) => (c.id === updated.id ? updated : c)));
      }
      setEditing(null);
    } catch (err) {
      if (err instanceof ApiError && err.details.length > 0) setProblems(err.details);
      else setProblems([describe(err)]);
    } finally {
      setBusy(false);
    }
  }

  // Used by the quick buttons on a card (move, star).
  async function quickUpdate(card: ApiCard, changes: Partial<CardInput>) {
    try {
      const updated = await api.update(card.id, toInput(card, changes));
      setCards((all) => all.map((c) => (c.id === updated.id ? updated : c)));
      setPageError('');
    } catch (err) {
      setPageError(describe(err));
    }
  }

  async function remove(card: ApiCard) {
    if (!window.confirm(`Delete “${card.title}”?`)) return;
    try {
      await api.remove(card.id);
      setCards((all) => all.filter((c) => c.id !== card.id));
      setPageError('');
    } catch (err) {
      setPageError(describe(err));
    }
  }

  const openForm = (which: Editing) => {
    setProblems([]);
    setEditing(which);
  };

  return (
    <>
      <header className="bar">
        <a className="logo" href="#" aria-label="Zencards home">
          <img src={logo} alt="Zencards" />
        </a>
        <span />
        <div className="bar-right">
          <span className="who">{user?.name || user?.email}</span>
          <a className="btn ghost ripple" href="#">Home</a>
          <button
            className="btn ripple"
            onClick={() => {
              void logout().then(() => {
                window.location.hash = '#';
              });
            }}
          >
            Log out
          </button>
        </div>
      </header>
      <main className="boardpage">
        <div className="boardpage-head">
          <h1>Your board</h1>
          <button className="btn ripple" onClick={() => openForm('new')}>Add card</button>
        </div>

        {pageError && (
          <p className="pageerror" role="alert">
            {pageError} <button className="linkbtn" onClick={() => void load()}>Try again</button>
          </p>
        )}

        {editing === 'new' && (
          <div className="formwrap">
            <CardForm initial={EMPTY} submitLabel="Add card" problems={problems} busy={busy} onSubmit={save} onCancel={() => setEditing(null)} />
          </div>
        )}

        {loading ? (
          <p className="sub">Loading your cards…</p>
        ) : (
          <div className="bp-cols">
            {COLUMN_ORDER.map((colId, index) => {
              const items = cards.filter((c) => c.column === colId);
              return (
                <section className="bp-col" key={colId} aria-label={COLUMN_NAMES[colId]}>
                  <h2>
                    <span>{COLUMN_NAMES[colId]}</span>
                    <span>{items.length}</span>
                  </h2>
                  {items.length === 0 && <p className="empty">No cards here yet.</p>}
                  {items.map((card) =>
                    editing === card.id ? (
                      <div className="bp-card editing" key={card.id}>
                        <CardForm
                          initial={toInput(card)}
                          submitLabel="Save"
                          problems={problems}
                          busy={busy}
                          onSubmit={save}
                          onCancel={() => setEditing(null)}
                        />
                      </div>
                    ) : (
                      <article className={`bp-card ${colId}`} key={card.id}>
                        <h3>{card.title}</h3>
                        {card.description && <p>{card.description}</p>}
                        {card.dueDate && <small>Due {dateOnly(card.dueDate)}</small>}
                        <div className="bp-actions">
                          <button onClick={() => quickUpdate(card, { important: !card.important })} aria-pressed={card.important} aria-label={`Mark ${card.title} important`}>
                            {card.important ? '★' : '☆'}
                          </button>
                          <button onClick={() => quickUpdate(card, { column: COLUMN_ORDER[index - 1] })} disabled={index === 0} aria-label="Move left">←</button>
                          <button onClick={() => quickUpdate(card, { column: COLUMN_ORDER[index + 1] })} disabled={index === COLUMN_ORDER.length - 1} aria-label="Move right">→</button>
                          <button onClick={() => openForm(card.id)}>Edit</button>
                          <button onClick={() => void remove(card)}>Delete</button>
                        </div>
                      </article>
                    ),
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
