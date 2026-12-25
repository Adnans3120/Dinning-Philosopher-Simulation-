import { APPROACHES, PHILOSOPHERS_META, STATES } from './constants.js';

const INITIAL_THINK_TIMERS = [1, 2, 3, 2, 4];

function formatTime(step) {
  const mins = String(Math.floor(step / 60)).padStart(2, '0');
  const secs = String(step % 60).padStart(2, '0');
  return `T+${mins}:${secs}`;
}

export function getLeftForkId(seat) {
  return seat;
}

export function getRightForkId(seat) {
  return (seat + 4) % 5;
}

export function createInitialState(approach = 'max4') {
  const isDeadlock = approach === 'deadlock';

  const philosophers = PHILOSOPHERS_META.map((meta, idx) => ({
    id: meta.id,
    name: meta.name,
    color: meta.color,
    bgTint: meta.bgTint,
    bookTitle: meta.bookTitle,
    bookColor: meta.bookColor,
    seat: idx,
    leftForkId: getLeftForkId(idx),
    rightForkId: getRightForkId(idx),
    state: STATES.THINKING,
    hasPermit: false,
    holdingLeft: false,
    holdingRight: false,
    eats: 0,
    reads: 1,
    readTicks: 0,
    waitTicks: 0,
    timer: isDeadlock ? 1 : INITIAL_THINK_TIMERS[idx],
    lastAction: `Reading "${meta.bookTitle}"`,
  }));

  const forks = Array.from({ length: 5 }, (_, id) => ({
    id,
    holder: null,
  }));

  return {
    approach,
    step: 0,
    philosophers,
    forks,
    semaphoreCount: 4,
    mutexOwner: null,
    schedulerCursor: 0,
    activePhilosopherId: null,
    deadlocked: false,
    waiterMessage: APPROACHES[approach].waiterRole,
    history: [
      {
        id: 1,
        step: 0,
        time: formatTime(0),
        philosopherId: null,
        philosopherName: 'System',
        type: 'info',
        message: `Initialized ${APPROACHES[approach].shortLabel}. All 5 philosophers are thinking and reading.`,
      },
    ],
  };
}

function deterministicDuration(id, step, min, span) {
  return min + ((id * 3 + step) % span);
}

function appendLog(history, step, philosopherId, philosopherName, type, message) {
  const nextId = history.length > 0 ? history[0].id + 1 : 1;
  return [
    {
      id: nextId,
      step,
      time: formatTime(step),
      philosopherId,
      philosopherName,
      type,
      message,
    },
    ...history.slice(0, 149),
  ];
}

function stepDeadlockDemo(state) {
  const step = state.step + 1;
  let philosophers = state.philosophers.map((p) => ({ ...p }));
  let forks = state.forks.map((f) => ({ ...f }));
  let history = [...state.history];
  let deadlocked = state.deadlocked;
  let waiterMessage = state.waiterMessage;

  if (deadlocked) {
    return state;
  }

  // Step 1: All 5 finish thinking and become hungry simultaneously
  if (philosophers.every((p) => p.state === STATES.THINKING)) {
    philosophers = philosophers.map((p) => ({
      ...p,
      state: STATES.WAITING,
      timer: 0,
      lastAction: 'Hungry — returning book, requesting Left fork',
    }));
    waiterMessage = 'All 5 philosophers are hungry simultaneously!';
    history = appendLog(
      history,
      step,
      null,
      'All',
      'wait',
      'All 5 philosophers finished reading and simultaneously became hungry.'
    );
    return {
      ...state,
      step,
      philosophers,
      forks,
      history,
      waiterMessage,
      activePhilosopherId: null,
    };
  }

  // Step 2: All 5 simultaneously pick up their Left fork
  if (philosophers.every((p) => p.state === STATES.WAITING && !p.holdingLeft)) {
    philosophers = philosophers.map((p) => {
      forks[p.leftForkId].holder = p.id;
      return {
        ...p,
        state: STATES.HOLDING_ONE,
        holdingLeft: true,
        lastAction: `Grabbed Left fork F${p.leftForkId}; waiting for F${p.rightForkId}`,
      };
    });
    waiterMessage = 'Warning: All 5 forks held! Every philosopher holds Left fork.';
    history = appendLog(
      history,
      step,
      null,
      'All',
      'acquire',
      'All 5 philosophers simultaneously acquired their Left fork (F0–F4). Zero forks remain free.'
    );
    return {
      ...state,
      step,
      philosophers,
      forks,
      history,
      waiterMessage,
      activePhilosopherId: null,
    };
  }

  // Step 3: All 5 attempt to acquire Right fork -> Deadlock!
  philosophers = philosophers.map((p) => ({
    ...p,
    state: STATES.DEADLOCKED,
    waitTicks: p.waitTicks + 1,
    lastAction: `DEADLOCKED: Holds F${p.leftForkId}, blocked waiting for F${p.rightForkId}`,
  }));
  deadlocked = true;
  waiterMessage = 'DEADLOCK DETECTED! Circular wait — no philosopher can proceed.';
  history = appendLog(
    history,
    step,
    null,
    'System',
    'deadlock',
    'DEADLOCK: All 5 philosophers hold 1 fork and wait forever for their right fork (Circular Wait). Press Reset to recover.'
  );

  return {
    ...state,
    step,
    philosophers,
    forks,
    history,
    deadlocked,
    waiterMessage,
    activePhilosopherId: null,
  };
}

export function stepSimulation(state) {
  if (state.approach === 'deadlock') {
    return stepDeadlockDemo(state);
  }

  const step = state.step + 1;
  const philosophers = state.philosophers.map((p) => ({ ...p }));
  const forks = state.forks.map((f) => ({ ...f }));
  let history = [...state.history];
  let semaphoreCount = state.semaphoreCount;
  let mutexOwner = null;
  let waiterMessage = state.waiterMessage;
  let activePhilosopherId = null;

  // Phase 1: Advance timers for THINKING and EATING philosophers
  for (let i = 0; i < 5; i += 1) {
    const p = philosophers[i];
    if (p.state === STATES.THINKING) {
      p.readTicks += 1;
      p.timer -= 1;
      if (p.timer <= 0) {
        p.state = STATES.WAITING;
        p.waitTicks = 0;
        p.lastAction = `Finished reading "${p.bookTitle}"; waiting to eat`;
        history = appendLog(
          history,
          step,
          p.id,
          p.name,
          'wait',
          `${p.name} returned "${p.bookTitle}" to the shelf and wants to eat.`
        );
      }
    } else if (p.state === STATES.EATING) {
      p.timer -= 1;
      if (p.timer <= 0) {
        // Release both forks
        forks[p.leftForkId].holder = null;
        forks[p.rightForkId].holder = null;
        p.holdingLeft = false;
        p.holdingRight = false;
        p.eats += 1;

        if (state.approach === 'max4' && p.hasPermit) {
          p.hasPermit = false;
          semaphoreCount += 1;
        }

        p.state = STATES.THINKING;
        p.reads += 1;
        p.timer = deterministicDuration(p.id, step, 3, 4);
        p.lastAction = `Finished meal #${p.eats}; released F${p.leftForkId} & F${p.rightForkId}`;
        activePhilosopherId = p.id;
        waiterMessage = `${p.name} released F${p.leftForkId} & F${p.rightForkId}${
          state.approach === 'max4' ? ` (Permits: ${semaphoreCount}/4)` : ''
        }`;

        history = appendLog(
          history,
          step,
          p.id,
          p.name,
          'release',
          `${p.name} finished eating (meal #${p.eats}), released F${p.leftForkId} & F${p.rightForkId}, and picked up "${p.bookTitle}".`
        );
      }
    } else if (p.state === STATES.WAITING || p.state === STATES.HOLDING_ONE) {
      p.waitTicks += 1;
    }
  }

  // Phase 2: Attempt synchronization progress in fair round-robin order
  for (let offset = 0; offset < 5; offset += 1) {
    const idx = (state.schedulerCursor + offset) % 5;
    const p = philosophers[idx];
    if (p.state !== STATES.WAITING && p.state !== STATES.HOLDING_ONE) {
      continue;
    }

    const leftFork = forks[p.leftForkId];
    const rightFork = forks[p.rightForkId];

    if (state.approach === 'max4') {
      if (!p.hasPermit) {
        if (semaphoreCount > 0) {
          semaphoreCount -= 1;
          p.hasPermit = true;
          p.lastAction = `Granted table permit (Semaphore: ${semaphoreCount}/4 left)`;
          activePhilosopherId = p.id;
          waiterMessage = `Waiter granted permit to ${p.name} (${semaphoreCount}/4 left)`;
          history = appendLog(
            history,
            step,
            p.id,
            p.name,
            'permit',
            `${p.name} acquired table semaphore permit (${semaphoreCount}/4 remaining).`
          );
          // Also try left fork immediately if free to keep pace crisp
          if (leftFork.holder === null) {
            leftFork.holder = p.id;
            p.holdingLeft = true;
            p.state = STATES.HOLDING_ONE;
            p.lastAction = `Acquired permit & Left fork F${p.leftForkId}`;
            history = appendLog(
              history,
              step,
              p.id,
              p.name,
              'acquire',
              `${p.name} picked up Left fork F${p.leftForkId}.`
            );
          }
        } else {
          p.lastAction = 'Blocked at semaphore (4/4 permits in use)';
          waiterMessage = `Table full (4/4 permits taken) — ${p.name} waits`;
        }
      } else if (!p.holdingLeft) {
        if (leftFork.holder === null) {
          leftFork.holder = p.id;
          p.holdingLeft = true;
          p.state = STATES.HOLDING_ONE;
          p.lastAction = `Picked up Left fork F${p.leftForkId}`;
          activePhilosopherId = p.id;
          waiterMessage = `${p.name} acquired Left fork F${p.leftForkId}`;
          history = appendLog(
            history,
            step,
            p.id,
            p.name,
            'acquire',
            `${p.name} picked up Left fork F${p.leftForkId}.`
          );
        }
      } else if (!p.holdingRight) {
        if (rightFork.holder === null) {
          rightFork.holder = p.id;
          p.holdingRight = true;
          p.state = STATES.EATING;
          p.timer = deterministicDuration(p.id, step, 2, 3);
          p.lastAction = `Eating with F${p.leftForkId} & F${p.rightForkId}`;
          activePhilosopherId = p.id;
          waiterMessage = `${p.name} acquired F${p.rightForkId} and is now eating!`;
          history = appendLog(
            history,
            step,
            p.id,
            p.name,
            'eat',
            `${p.name} picked up Right fork F${p.rightForkId} and started eating.`
          );
        } else {
          p.lastAction = `Holding F${p.leftForkId}, waiting for F${p.rightForkId}`;
        }
      }
    } else if (state.approach === 'both') {
      mutexOwner = p.id;
      if (leftFork.holder === null && rightFork.holder === null) {
        leftFork.holder = p.id;
        rightFork.holder = p.id;
        p.holdingLeft = true;
        p.holdingRight = true;
        p.state = STATES.EATING;
        p.timer = deterministicDuration(p.id, step, 2, 3);
        p.lastAction = `Atomic pickup of F${p.leftForkId} & F${p.rightForkId} — eating`;
        activePhilosopherId = p.id;
        waiterMessage = `Mutex granted: ${p.name} picked both F${p.leftForkId} & F${p.rightForkId}`;
        history = appendLog(
          history,
          step,
          p.id,
          p.name,
          'eat',
          `${p.name} passed mutex check (both F${p.leftForkId} & F${p.rightForkId} free) and started eating.`
        );
      } else {
        const busy = [
          leftFork.holder !== null ? `F${p.leftForkId}` : null,
          rightFork.holder !== null ? `F${p.rightForkId}` : null,
        ]
          .filter(Boolean)
          .join(' & ');
        p.lastAction = `Mutex check failed (${busy} busy) — holding 0 forks`;
        if (activePhilosopherId === null) {
          waiterMessage = `Mutex check for ${p.name}: ${busy} busy — waits empty-handed`;
        }
      }
    } else if (state.approach === 'evenodd') {
      const isEven = p.id % 2 === 0;
      const firstKey = isEven ? 'holdingLeft' : 'holdingRight';
      const secondKey = isEven ? 'holdingRight' : 'holdingLeft';
      const firstFork = isEven ? leftFork : rightFork;
      const secondFork = isEven ? rightFork : leftFork;
      const firstLabel = isEven ? 'Left' : 'Right';
      const secondLabel = isEven ? 'Right' : 'Left';

      if (!p[firstKey]) {
        if (firstFork.holder === null) {
          firstFork.holder = p.id;
          p[firstKey] = true;
          p.state = STATES.HOLDING_ONE;
          p.lastAction = `${isEven ? 'Even' : 'Odd'} rule: acquired ${firstLabel} F${firstFork.id}`;
          activePhilosopherId = p.id;
          waiterMessage = `${p.name} (${isEven ? 'Even' : 'Odd'}) picked ${firstLabel} F${firstFork.id}`;
          history = appendLog(
            history,
            step,
            p.id,
            p.name,
            'acquire',
            `${p.name} (${isEven ? 'Even' : 'Odd'}) acquired ${firstLabel} fork F${firstFork.id} first.`
          );
        } else {
          p.lastAction = `Waiting for ${firstLabel} fork F${firstFork.id}`;
        }
      } else if (!p[secondKey]) {
        if (secondFork.holder === null) {
          secondFork.holder = p.id;
          p[secondKey] = true;
          p.state = STATES.EATING;
          p.timer = deterministicDuration(p.id, step, 2, 3);
          p.lastAction = `Acquired ${secondLabel} F${secondFork.id} — eating!`;
          activePhilosopherId = p.id;
          waiterMessage = `${p.name} acquired ${secondLabel} F${secondFork.id} and is eating!`;
          history = appendLog(
            history,
            step,
            p.id,
            p.name,
            'eat',
            `${p.name} acquired ${secondLabel} fork F${secondFork.id} and started eating.`
          );
        } else {
          p.lastAction = `Holding F${firstFork.id}, waiting for ${secondLabel} F${secondFork.id}`;
        }
      }
    }
  }

  return {
    ...state,
    step,
    philosophers,
    forks,
    semaphoreCount,
    mutexOwner,
    schedulerCursor: (state.schedulerCursor + 1) % 5,
    activePhilosopherId,
    waiterMessage,
    history,
  };
}
