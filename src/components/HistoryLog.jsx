import React from 'react';

const TYPE_STYLES = {
  info: { label: 'Init', cls: 'log-info' },
  wait: { label: 'Wait', cls: 'log-wait' },
  permit: { label: 'Permit', cls: 'log-permit' },
  acquire: { label: 'Fork', cls: 'log-acquire' },
  eat: { label: 'Eat', cls: 'log-eat' },
  release: { label: 'Release', cls: 'log-release' },
  deadlock: { label: 'Deadlock', cls: 'log-deadlock' },
};

export default function HistoryLog({ history }) {
  return (
    <div className="card history-card">
      <div className="history-header">
        <h2 className="history-title">History</h2>
        <span className="history-count">{history.length} events</span>
      </div>
      <div className="history-list" role="log" aria-live="polite">
        {history.map((entry) => {
          const style = TYPE_STYLES[entry.type] || TYPE_STYLES.info;
          return (
            <div key={entry.id} className={`history-item ${entry.type === 'deadlock' ? 'history-item-deadlock' : ''}`}>
              <div className="history-meta">
                <span className="history-step">Step {entry.step}</span>
                <span className={`history-tag ${style.cls}`}>{style.label}</span>
                <span className="history-time">{entry.time}</span>
              </div>
              <p className="history-msg">{entry.message}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
