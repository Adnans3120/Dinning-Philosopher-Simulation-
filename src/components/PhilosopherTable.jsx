import React from 'react';
import { STATES } from '../simulation/constants';

function PhilosopherAvatar({ id, color }) {
  // Subtle distinct mini-bust icons inspired by the reference table icons
  return (
    <span className="phil-avatar" style={{ backgroundColor: `${color}1f`, borderColor: color }}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <circle cx="12" cy="8.5" r="4" fill="#f3c6a5" stroke="#334155" strokeWidth="1.2" />
        <path
          d="M5.5,20 C5.5,15.5 8.5,13.5 12,13.5 C15.5,13.5 18.5,15.5 18.5,20"
          fill={color}
          stroke="#334155"
          strokeWidth="1.2"
        />
        {id === 0 && <path d="M8,8.5 Q12,12 16,8.5" fill="none" stroke="#94a3b8" strokeWidth="1.6" />}
        {id === 1 && <path d="M8,6 Q12,3 16,6" fill="none" stroke="#475569" strokeWidth="1.8" />}
        {id === 2 && <circle cx="12" cy="7.5" r="4.3" fill="none" stroke="#b45309" strokeWidth="1.2" />}
        {id === 3 && <path d="M8,5.5 L16,5.5" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />}
        {id === 4 && <path d="M9,10.5 Q12,12 15,10.5" fill="none" stroke="#1e293b" strokeWidth="1.7" />}
      </svg>
    </span>
  );
}

const STATE_CLASS = {
  [STATES.THINKING]: 'pill-thinking',
  [STATES.WAITING]: 'pill-waiting',
  [STATES.HOLDING_ONE]: 'pill-holding',
  [STATES.EATING]: 'pill-eating',
  [STATES.DEADLOCKED]: 'pill-deadlocked',
};

const STATE_TEXT = {
  [STATES.THINKING]: 'Thinking',
  [STATES.WAITING]: 'Waiting',
  [STATES.HOLDING_ONE]: 'Holding 1',
  [STATES.EATING]: 'Eating',
  [STATES.DEADLOCKED]: 'Deadlocked',
};

export default function PhilosopherTable({ philosophers, forks, activePhilosopherId }) {
  return (
    <div className="card table-card">
      <div className="table-scroll">
        <table className="phil-table">
          <thead>
            <tr>
              <th>Philosopher</th>
              <th>Seat</th>
              <th>Left</th>
              <th>Right</th>
              <th>Eats</th>
              <th>Book</th>
              <th>Read</th>
            </tr>
          </thead>
          <tbody>
            {philosophers.map((p) => {
              const leftFree = forks[p.leftForkId].holder === null;
              const rightFree = forks[p.rightForkId].holder === null;
              const isReading = p.state === STATES.THINKING;
              const isRowActive = activePhilosopherId === p.id;

              return (
                <tr key={p.id} className={isRowActive ? 'row-highlight' : ''}>
                  <td>
                    <div className="phil-cell">
                      <PhilosopherAvatar id={p.id} color={p.color} />
                      <div className="phil-name-wrap">
                        <span className="phil-name">{p.name}</span>
                        <span className={`state-pill ${STATE_CLASS[p.state]}`}>
                          {STATE_TEXT[p.state]}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="mono-cell">{p.seat}</td>
                  <td>
                    <span
                      className={`fork-chip ${
                        p.holdingLeft
                          ? p.state === STATES.DEADLOCKED
                            ? 'fork-deadlock'
                            : 'fork-held'
                          : leftFree
                          ? 'fork-free'
                          : 'fork-busy'
                      }`}
                    >
                      F{p.leftForkId} {p.holdingLeft ? 'Held' : leftFree ? 'Free' : 'Busy'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`fork-chip ${
                        p.holdingRight
                          ? 'fork-held'
                          : rightFree
                          ? 'fork-free'
                          : 'fork-busy'
                      }`}
                    >
                      F{p.rightForkId} {p.holdingRight ? 'Held' : rightFree ? 'Free' : 'Busy'}
                    </span>
                  </td>
                  <td className="mono-cell bold-cell">{p.eats}</td>
                  <td>
                    <span className="book-cell" title={p.bookTitle}>
                      <span className="book-dot" style={{ backgroundColor: p.bookColor }} />
                      <span className="book-title">{p.bookTitle}</span>
                      <span className="book-status">{isReading ? '(Reading)' : '(Shelf)'}</span>
                    </span>
                  </td>
                  <td className="mono-cell">
                    {p.reads} <span className="muted-sub">({p.readTicks}t)</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
