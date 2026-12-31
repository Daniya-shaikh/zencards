import { palette } from '../theme';

const CHECKLIST = [
  { text: 'Draft the landing copy', done: true },
  { text: 'Pick the colors', done: true },
  { text: 'Build the board page', done: false },
  { text: 'Test on a phone', done: false },
];

const DAYS_PER_COLUMN = [
  { name: 'To do', days: 2, height: 25, color: palette.slate },
  { name: 'Doing', days: 5, height: 62, color: palette.olive },
  { name: 'Review', days: 8, height: 100, color: palette.maroon },
  { name: 'Done', days: 1, height: 12, color: palette.mustard },
];

export default function Features() {
  return (
    <>
      <section className="feat" id="features">
        <div className="txt">
          <h2>Cards that hold the whole task</h2>
          <p>
            Write the description, set a due date, tick off a checklist and star what matters most.
            Everything about a task stays on one card.
          </p>
        </div>
        <div className="panel">
          <div className="meta">
            <span className="chip">Due Fri 18 Dec</span>
            <span className="chip">Important</span>
            <span className="chip">2 of 4 done</span>
          </div>
          <ul className="chk">
            {CHECKLIST.map((item) => (
              <li key={item.text}>
                <span className={item.done ? 'box on' : 'box'} />
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="feat">
        <div className="txt">
          <h2>Everyone sees changes live</h2>
          <p>
            Share a board with your teammates and every move, edit and new card shows up on their
            screen straight away. No refreshing, no “which version is this”.
          </p>
        </div>
        <div className="panel">
          <div className="live">
            <span className="dot" style={{ background: palette.plum }}>A</span>
            Asha moved <b>Write onboarding email</b> to Doing
          </div>
          <div className="live">
            <span className="dot" style={{ background: palette.olive }}>R</span>
            Rohan checked off <b>Test on a phone</b>
          </div>
          <div className="live">
            <span className="dot" style={{ background: palette.slate }}>M</span>
            Meera added a card to <b>To do</b>
          </div>
        </div>
      </section>

      <section className="feat" id="insights">
        <div className="txt">
          <h2>See where work gets stuck</h2>
          <p>
            Zencards keeps a history of every card move, so you can see how long cards take and which
            column they wait in. Dashboards are built in Power BI on the same database.
          </p>
        </div>
        <div className="panel">
          <div
            className="bars"
            role="img"
            aria-label={`Average days a card spends in each column: ${DAYS_PER_COLUMN.map((d) => `${d.name} ${d.days}`).join(', ')}`}
          >
            {DAYS_PER_COLUMN.map((d) => (
              <div key={d.name}>
                <b style={{ height: `${d.height}%`, background: d.color }} />
                {d.name}
                <br />
                {d.days} d
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
