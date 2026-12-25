export const PHILOSOPHERS_META = [
  {
    id: 0,
    name: 'Socrates',
    color: '#6366f1',
    bgTint: '#eef2ff',
    bookTitle: 'The Republic',
    bookColor: '#c0392b',
    avatarSeed: 'socrates',
  },
  {
    id: 1,
    name: 'Plato',
    color: '#0ea5e9',
    bgTint: '#e0f2fe',
    bookTitle: 'Symposium',
    bookColor: '#2980b9',
    avatarSeed: 'plato',
  },
  {
    id: 2,
    name: 'Aristotle',
    color: '#d97706',
    bgTint: '#fef3c7',
    bookTitle: 'Nicomachean Ethics',
    bookColor: '#27ae60',
    avatarSeed: 'aristotle',
  },
  {
    id: 3,
    name: 'Kant',
    color: '#8b5cf6',
    bgTint: '#f3e8ff',
    bookTitle: 'Critique of Pure Reason',
    bookColor: '#8e44ad',
    avatarSeed: 'kant',
  },
  {
    id: 4,
    name: 'Nietzsche',
    color: '#ec4899',
    bgTint: '#fce7f3',
    bookTitle: 'Thus Spoke Zarathustra',
    bookColor: '#d35400',
    avatarSeed: 'nietzsche',
  },
];

export const APPROACHES = {
  max4: {
    id: 'max4',
    shortLabel: 'Approach 1: Max 4 Semaphore',
    title: 'Allowing a Maximum of 4 Philosophers at a Time',
    mechanism: 'Counting Semaphore (room = 4)',
    conditionBroken: 'Breaks Circular Wait / Resource Saturation',
    waiterRole: 'Gatekeeper (4 Table Permits)',
    resourceAllocation:
      'At most 4 philosophers may hold forks simultaneously; by the Pigeonhole Principle, at least 1 is guaranteed to acquire both forks.',
    waitingTime:
      'Low to moderate; the 5th hungry philosopher waits at the table semaphore before picking up any fork.',
    deadlockPrevention:
      'Prevents all 5 philosophers from simultaneously holding 1 fork and waiting for a second.',
    pseudocode: [
      'wait(room_semaphore); // init = 4',
      'wait(fork[left]);',
      'wait(fork[right]);',
      'eat();',
      'signal(fork[right]);',
      'signal(fork[left]);',
      'signal(room_semaphore);',
    ],
  },
  both: {
    id: 'both',
    shortLabel: 'Approach 2: Both Forks Atomic',
    title: 'Pick Forks Only When Both Are Available',
    mechanism: 'Mutex / Monitor Atomic Check',
    conditionBroken: 'Breaks Hold-and-Wait Condition',
    waiterRole: 'Mutex Arbitrator (Atomic Check)',
    resourceAllocation:
      'Philosopher inspects both left and right forks inside a critical section; forks are acquired together or not at all.',
    waitingTime:
      'Moderate; a philosopher with only 1 free neighbor fork yields immediately without blocking neighbors.',
    deadlockPrevention:
      'Eliminates Hold-and-Wait completely: no philosopher ever holds one fork while waiting for the other.',
    pseudocode: [
      'lock(mutex);',
      'if (free(left) && free(right)) {',
      '  take(left); take(right);',
      '} else { wait_without_holding(); }',
      'unlock(mutex);',
      'if (has_both) eat(); release_both();',
    ],
  },
  evenodd: {
    id: 'evenodd',
    shortLabel: 'Approach 3: Even–Odd Rule',
    title: 'Even–Odd Asymmetric Fork Selection',
    mechanism: 'Asymmetric Resource Ordering',
    conditionBroken: 'Breaks Circular-Wait Condition',
    waiterRole: 'Rule Enforcer (Even: L→R, Odd: R→L)',
    resourceAllocation:
      'Even philosophers (0, 2, 4) acquire Left fork then Right; Odd philosophers (1, 3) acquire Right fork then Left.',
    waitingTime:
      'Balanced and decentralized; no central semaphore bottleneck, though adjacent pairs compete directly on shared forks.',
    deadlockPrevention:
      'Imposes a partial ordering on forks so a closed cycle of waiting processes cannot form.',
    pseudocode: [
      'if (id % 2 == 0) {',
      '  wait(fork[left]); wait(fork[right]);',
      '} else {',
      '  wait(fork[right]); wait(fork[left]);',
      '}',
      'eat(); release(left, right);',
    ],
  },
  deadlock: {
    id: 'deadlock',
    shortLabel: 'Deadlock Demo Mode',
    title: 'Naive Simultaneous Left-First Acquisition (Deadlock)',
    mechanism: 'Unsynchronized Greedy Acquisition',
    conditionBroken: 'None — All 4 Coffman Conditions Hold',
    waiterRole: 'Observer (No Prevention Active)',
    resourceAllocation:
      'Every philosopher grabs their left fork at the same time and waits indefinitely for their right fork.',
    waitingTime:
      'Infinite once deadlocked — zero progress can occur without external intervention (Reset).',
    deadlockPrevention:
      'Demonstrates Mutual Exclusion + Hold & Wait + No Preemption + Circular Wait causing total system stall.',
    pseudocode: [
      '// Naive algorithm (deadlock-prone)',
      'wait(fork[left]);   // All 5 grab left',
      'wait(fork[right]);  // All 5 block forever!',
      'eat();',
    ],
  },
};

export const STATES = {
  THINKING: 'THINKING',
  WAITING: 'WAITING',
  HOLDING_ONE: 'HOLDING_ONE',
  EATING: 'EATING',
  DEADLOCKED: 'DEADLOCKED',
};
