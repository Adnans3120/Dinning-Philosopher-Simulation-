import React, { useEffect, useState } from 'react';
import { APPROACHES, STATES } from './simulation/constants';
import { createInitialState, stepSimulation } from './simulation/engine';
import DiningTable from './components/DiningTable';
import WaiterFigure from './components/WaiterFigure';
import Bookshelf from './components/Bookshelf';
import PhilosopherTable from './components/PhilosopherTable';
import HistoryLog from './components/HistoryLog';
import ComparisonSection from './components/ComparisonSection';

export default function App() {
  const [simState, setSimState] = useState(() => createInitialState('max4'));
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  // Run interval when active
  useEffect(() => {
    if (!isRunning || simState.deadlocked) {
      if (simState.deadlocked && isRunning) {
        setIsRunning(false);
      }
      return undefined;
    }

    const intervalMs = Math.max(220, Math.round(1100 / speedMultiplier));
    const timer = setInterval(() => {
      setSimState((prev) => stepSimulation(prev));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isRunning, speedMultiplier, simState.deadlocked]);

  const handleSelectApproach = (nextApproach) => {
    setIsRunning(false);
    setHasStarted(false);
    setSimState(createInitialState(nextApproach));
  };

  const handleStartOrResume = () => {
    if (simState.deadlocked) return;
    setHasStarted(true);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleStep = () => {
    if (simState.deadlocked) return;
    setIsRunning(false);
    setHasStarted(true);
    setSimState((prev) => stepSimulation(prev));
  };

  const handleReset = () => {
    setIsRunning(false);
    setHasStarted(false);
    setSimState((prev) => createInitialState(prev.approach));
  };

  const thinkingCount = simState.philosophers.filter((p) => p.state === STATES.THINKING).length;
  const waitingCount = simState.philosophers.filter(
    (p) =>
      p.state === STATES.WAITING ||
      p.state === STATES.HOLDING_ONE ||
      p.state === STATES.DEADLOCKED
  ).length;
  const eatingCount = simState.philosophers.filter((p) => p.state === STATES.EATING).length;
  const totalMeals = simState.philosophers.reduce((sum, p) => sum + p.eats, 0);
  const freeForks = simState.forks.filter((f) => f.holder === null).length;

  return (
    <div className="app-shell">
      {/* Top Header & Controls */}
      <header className="top-bar">
        <div className="brand-block">
          <div className="brand-title-row">
            <h1 className="brand-title">Dining Philosophers Problem</h1>
            <span className="os-tag">OS Synchronization Simulator</span>
          </div>
          <div className="approach-tabs" role="tablist" aria-label="Synchronization Approaches">
            {Object.values(APPROACHES).map((item) => {
              const active = simState.approach === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`approach-btn ${active ? 'active' : ''} ${
                    item.id === 'deadlock' ? 'approach-danger' : ''
                  }`}
                  onClick={() => handleSelectApproach(item.id)}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="controls-block">
          <div className="btn-group">
            {!isRunning ? (
              <button
                type="button"
                className="ctrl-btn ctrl-primary"
                onClick={handleStartOrResume}
                disabled={simState.deadlocked}
              >
                {hasStarted && simState.step > 0 ? 'Resume' : 'Start'}
              </button>
            ) : (
              <button type="button" className="ctrl-btn ctrl-warn" onClick={handlePause}>
                Pause
              </button>
            )}
            <button
              type="button"
              className="ctrl-btn"
              onClick={handleStep}
              disabled={simState.deadlocked}
              title="Execute one simulation step"
            >
              Step
            </button>
            <button type="button" className="ctrl-btn" onClick={handleReset}>
              Reset
            </button>
          </div>

          <label className="speed-control">
            <span className="speed-label">Speed: {speedMultiplier.toFixed(1)}x</span>
            <input
              type="range"
              min="0.5"
              max="4"
              step="0.5"
              value={speedMultiplier}
              onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
            />
          </label>
        </div>
      </header>

      {/* Deadlock Alert Banner */}
      {simState.deadlocked && (
        <div className="deadlock-banner" role="alert">
          <div>
            <strong>Deadlock Detected (Step {simState.step}):</strong> All 5 philosophers hold their Left fork
            and wait indefinitely for their Right fork. Mutual Exclusion + Hold &amp; Wait + No Preemption +
            Circular Wait are all active.
          </div>
          <button type="button" className="ctrl-btn ctrl-danger" onClick={handleReset}>
            Reset Simulation
          </button>
        </div>
      )}

      {/* Live Statistics Strip */}
      <section className="stats-strip" aria-label="Simulation Statistics">
        <div className="stat-pill">
          <span className="stat-dot dot-thinking" />
          <span className="stat-k">Thinking</span>
          <span className="stat-v">{thinkingCount}</span>
        </div>
        <div className="stat-pill">
          <span className="stat-dot dot-waiting" />
          <span className="stat-k">Waiting</span>
          <span className="stat-v">{waitingCount}</span>
        </div>
        <div className="stat-pill">
          <span className="stat-dot dot-eating" />
          <span className="stat-k">Eating</span>
          <span className="stat-v">{eatingCount}</span>
        </div>
        <div className="stat-pill">
          <span className="stat-k">Total Meals</span>
          <span className="stat-v">{totalMeals}</span>
        </div>
        <div className="stat-pill">
          <span className="stat-k">Available Forks</span>
          <span className="stat-v">{freeForks} / 5</span>
        </div>
        <div className="stat-pill">
          <span className="stat-k">Step</span>
          <span className="stat-v">{simState.step}</span>
        </div>
      </section>

      {/* Main Visual Stage matching reference screenshot: Table (left) — Waiter (center) — Bookshelf (right) */}
      <main className="main-canvas">
        <section className="scene-row" aria-label="Dining Room Visualization">
          <DiningTable
            philosophers={simState.philosophers}
            forks={simState.forks}
            deadlocked={simState.deadlocked}
            activePhilosopherId={simState.activePhilosopherId}
          />
          <WaiterFigure
            approach={simState.approach}
            semaphoreCount={simState.semaphoreCount}
            mutexOwner={simState.mutexOwner}
            philosophers={simState.philosophers}
            waiterMessage={simState.waiterMessage}
            deadlocked={simState.deadlocked}
          />
          <Bookshelf philosophers={simState.philosophers} />
        </section>

        {/* Bottom Split matching reference screenshot: Philosopher Table (left) & History Log (right) */}
        <section className="dashboard-row">
          <PhilosopherTable
            philosophers={simState.philosophers}
            forks={simState.forks}
            activePhilosopherId={simState.activePhilosopherId}
          />
          <HistoryLog history={simState.history} />
        </section>

        {/* Approach Comparison & Live Pseudocode */}
        <ComparisonSection
          activeApproach={simState.approach}
          onSelectApproach={handleSelectApproach}
        />
      </main>
    </div>
  );
}
