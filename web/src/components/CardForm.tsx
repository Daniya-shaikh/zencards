import { useState, type FormEvent } from 'react';
import type { CardInput, ColumnId } from '../api';

export const COLUMN_NAMES: Record<ColumnId, string> = { todo: 'To do', doing: 'Doing', done: 'Done' };

interface Props {
  initial: CardInput;
  submitLabel: string;
  problems: string[]; // messages from the server, shown under the form
  busy: boolean;
  onSubmit: (input: CardInput) => void;
  onCancel: () => void;
}

export default function CardForm({ initial, submitLabel, problems, busy, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [column, setColumn] = useState<ColumnId>(initial.column);
  const [dueDate, setDueDate] = useState(initial.dueDate ?? '');
  const [important, setImportant] = useState(initial.important);
  const [localError, setLocalError] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (title.trim() === '') {
      setLocalError('Please give the card a title.');
      return;
    }
    setLocalError('');
    onSubmit({ title, description, column, important, dueDate: dueDate === '' ? null : dueDate });
  }

  return (
    <form className="cardform" onSubmit={handleSubmit} noValidate>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} autoFocus />
      </label>
      <label>
        Description
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={2000} />
      </label>
      <div className="cardform-row">
        <label>
          Column
          <select value={column} onChange={(e) => setColumn(e.target.value as ColumnId)}>
            {(Object.keys(COLUMN_NAMES) as ColumnId[]).map((id) => (
              <option key={id} value={id}>{COLUMN_NAMES[id]}</option>
            ))}
          </select>
        </label>
        <label>
          Due date
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </label>
        <label className="check">
          <input type="checkbox" checked={important} onChange={(e) => setImportant(e.target.checked)} />
          Important
        </label>
      </div>
      {(localError || problems.length > 0) && (
        <ul className="problems" role="alert">
          {localError && <li>{localError}</li>}
          {problems.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}
      <div className="cardform-actions">
        <button className="btn ripple" type="submit" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
        <button className="btn ghost ripple" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}
