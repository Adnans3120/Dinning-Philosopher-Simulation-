import React from 'react';
import { APPROACHES } from '../simulation/constants';

export default function ComparisonSection({ activeApproach, onSelectApproach }) {
  const approachList = Object.values(APPROACHES);
  const current = APPROACHES[activeApproach];

  return (
    <section className="card comparison-card" aria-label="Synchronization Approach Comparison">
      <div className="comparison-top">
        <div>
          <h2 className="section-title">Synchronization Approaches Comparison &amp; Logic</h2>
          <p className="section-subtitle">
            Compare resource allocation, waiting behavior, and deadlock prevention across all implemented techniques.
          </p>
        </div>
        <div className="active-algo-chip">Active: {current.shortLabel}</div>
      </div>

      <div className="comparison-grid">
        <div className="comparison-table-wrap">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Approach</th>
                <th>Mechanism &amp; Condition Broken</th>
                <th>Resource Allocation</th>
                <th>Waiting Time</th>
                <th>Deadlock Prevention</th>
              </tr>
            </thead>
            <tbody>
              {approachList.map((item) => {
                const isActive = item.id === activeApproach;
                return (
                  <tr
                    key={item.id}
                    className={isActive ? 'comp-row-active' : ''}
                    onClick={() => onSelectApproach(item.id)}
                    title="Click to switch simulation to this approach"
                  >
                    <td>
                      <div className="comp-name">{item.shortLabel}</div>
                      <span className={`comp-pill ${item.id === 'deadlock' ? 'comp-pill-danger' : 'comp-pill-safe'}`}>
                        {item.id === 'deadlock' ? 'Deadlock Prone' : 'Deadlock Free'}
                      </span>
                    </td>
                    <td>
                      <strong>{item.mechanism}</strong>
                      <div className="comp-sub">{item.conditionBroken}</div>
                    </td>
                    <td>{item.resourceAllocation}</td>
                    <td>{item.waitingTime}</td>
                    <td>{item.deadlockPrevention}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="pseudocode-panel">
          <div className="pseudocode-header">
            <span>Algorithm Pseudocode</span>
            <span className="pseudocode-tag">{current.mechanism}</span>
          </div>
          <pre className="pseudocode-body">
            <code>{current.pseudocode.join('\n')}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
