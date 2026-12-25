import React from 'react';
import { STATES } from '../simulation/constants';

const STATE_BADGES = {
  [STATES.THINKING]: { label: 'Thinking', bg: '#e0e7ff', border: '#6366f1', text: '#3730a3' },
  [STATES.WAITING]: { label: 'Waiting', bg: '#fef3c7', border: '#f59e0b', text: '#92400e' },
  [STATES.HOLDING_ONE]: { label: '1 Fork', bg: '#ffedd5', border: '#ea580c', text: '#9a3412' },
  [STATES.EATING]: { label: 'Eating', bg: '#dcfce7', border: '#22c55e', text: '#166534' },
  [STATES.DEADLOCKED]: { label: 'Deadlocked', bg: '#fee2e2', border: '#ef4444', text: '#991b1b' },
};

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export default function DiningTable({ philosophers, forks, deadlocked, activePhilosopherId }) {
  const cx = 210;
  const cy = 200;
  const tableR = 104;
  const chairR = 136;
  const plateR = 72;
  const forkR = 68;

  // Seat angles: seat 0 at top (-90 deg), going clockwise every 72 deg
  const seatAngles = [-90, -18, 54, 126, 198];

  return (
    <div className="table-stage">
      <svg
        viewBox="0 0 420 400"
        className="dining-table-svg"
        role="img"
        aria-label="Circular dining table with 5 philosophers and 5 forks"
      >
        <defs>
          <radialGradient id="woodTableGrad" cx="45%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#775743" />
            <stop offset="70%" stopColor="#5f4333" />
            <stop offset="100%" stopColor="#4c3426" />
          </radialGradient>
          <linearGradient id="chairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7f5f4b" />
            <stop offset="100%" stopColor="#5c4232" />
          </linearGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#1e1b18" floodOpacity="0.18" />
          </filter>
          <filter id="plateShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#000000" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* 5 Wooden Chairs */}
        {philosophers.map((p, idx) => {
          const angle = seatAngles[idx];
          const rad = degToRad(angle);
          const x = cx + chairR * Math.cos(rad);
          const y = cy + chairR * Math.sin(rad);
          const isEating = p.state === STATES.EATING;
          const isDeadlocked = p.state === STATES.DEADLOCKED;
          const isActive = activePhilosopherId === p.id;

          return (
            <g key={`chair-${p.id}`}>
              <g transform={`translate(${x}, ${y}) rotate(${angle + 90})`} filter="url(#softShadow)">
                {/* Chair cushion / seat */}
                <rect
                  x="-30"
                  y="-22"
                  width="60"
                  height="52"
                  rx="7"
                  fill="url(#chairGrad)"
                  stroke={isEating ? '#22c55e' : isDeadlocked ? '#ef4444' : isActive ? '#3b82f6' : '#4a3325'}
                  strokeWidth={isEating || isDeadlocked || isActive ? '2.5' : '1.5'}
                />
                {/* Chair backrest */}
                <rect x="-32" y="-26" width="64" height="10" rx="4" fill="#4f3729" />
              </g>
            </g>
          );
        })}

        {/* Main Circular Wooden Table */}
        <circle
          cx={cx}
          cy={cy}
          r={tableR}
          fill="url(#woodTableGrad)"
          stroke={deadlocked ? '#ef4444' : '#4a3325'}
          strokeWidth={deadlocked ? '4' : '3'}
          filter="url(#softShadow)"
        />
        <circle
          cx={cx}
          cy={cy}
          r={tableR - 6}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />

        {/* Center subtle status medallion */}
        <circle cx={cx} cy={cy} r="22" fill="rgba(255,255,255,0.07)" />
        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          fontSize="9"
          fontWeight="600"
          fill="rgba(255,255,255,0.72)"
        >
          {deadlocked ? 'STALLED' : 'TABLE'}
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fontSize="8"
          fill={deadlocked ? '#fca5a5' : 'rgba(255,255,255,0.55)'}
        >
          {deadlocked ? 'DEADLOCK' : `${forks.filter((f) => f.holder === null).length}/5 free`}
        </text>

        {/* 5 White Plates (0..4) */}
        {philosophers.map((p, idx) => {
          const angle = seatAngles[idx];
          const rad = degToRad(angle);
          const px = cx + plateR * Math.cos(rad);
          const py = cy + plateR * Math.sin(rad);
          const isEating = p.state === STATES.EATING;

          return (
            <g key={`plate-${p.id}`} transform={`translate(${px}, ${py})`} filter="url(#plateShadow)">
              <circle
                r="21"
                fill="#ffffff"
                stroke={isEating ? '#22c55e' : '#e2e8f0'}
                strokeWidth={isEating ? '2.5' : '1.5'}
              />
              <circle r="15" fill={isEating ? '#fef9c3' : '#f8fafc'} stroke="#cbd5e1" strokeWidth="1" />
              {isEating && (
                <g opacity="0.85">
                  <path
                    d="M-7,2 Q0,-6 7,2 Q0,8 -7,2 Z"
                    fill="#f59e0b"
                    stroke="#d97706"
                    strokeWidth="0.8"
                  />
                  <circle cx="-3" cy="1" r="1.5" fill="#dc2626" />
                  <circle cx="3" cy="2" r="1.5" fill="#dc2626" />
                </g>
              )}
              <text
                y={isEating ? '12' : '3.5'}
                textAnchor="middle"
                fontSize={isEating ? '7.5' : '9.5'}
                fontWeight="700"
                fill="#334155"
              >
                {idx}
              </text>
            </g>
          );
        })}

        {/* 5 Forks placed between adjacent plates */}
        {forks.map((fork) => {
          // Fork i sits between Seat i (left of seat i) and Seat (i+1)%5 (right of seat i+1)
          const baseAngle = seatAngles[fork.id] + 36;
          let targetAngle = baseAngle;
          let targetRadius = forkR;
          let rotationOffset = 0;

          if (fork.holder !== null) {
            const holderAngle = seatAngles[fork.holder];
            // Move fork closer to the holder's plate side
            const isLeftOfHolder = fork.id === fork.holder;
            targetAngle = holderAngle + (isLeftOfHolder ? 20 : -20);
            targetRadius = 78;
            rotationOffset = isLeftOfHolder ? -15 : 15;
          }

          const rad = degToRad(targetAngle);
          const fx = cx + targetRadius * Math.cos(rad);
          const fy = cy + targetRadius * Math.sin(rad);
          const holderPhil = fork.holder !== null ? philosophers[fork.holder] : null;
          const isHeld = fork.holder !== null;
          const forkFill = deadlocked
            ? '#ef4444'
            : isHeld
            ? holderPhil.color
            : '#e2e8f0';
          const forkStroke = deadlocked
            ? '#991b1b'
            : isHeld
            ? '#0f172a'
            : '#64748b';

          return (
            <g
              key={`fork-${fork.id}`}
              className="fork-group"
              transform={`translate(${fx}, ${fy}) rotate(${targetAngle - 90 + rotationOffset})`}
            >
              {/* Subtle glow ring if acquired */}
              {isHeld && (
                <circle r="16" fill={deadlocked ? 'rgba(239,68,68,0.22)' : 'rgba(255,255,255,0.2)'} />
              )}
              {/* Fork Handle & Tines */}
              <rect
                x="-2"
                y="-1"
                width="4"
                height="16"
                rx="2"
                fill={forkFill}
                stroke={forkStroke}
                strokeWidth="0.9"
              />
              <path
                d="M-4.5,-14 L-4.5,-3 Q-4.5,0 0,0 Q4.5,0 4.5,-3 L4.5,-14 M-1.5,-14 L-1.5,-3 M1.5,-14 L1.5,-3"
                fill="none"
                stroke={isHeld ? '#ffffff' : '#f8fafc'}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M-4.5,-14 L-4.5,-3 Q-4.5,0 0,0 Q4.5,0 4.5,-3 L4.5,-14 M-1.5,-14 L-1.5,-3 M1.5,-14 L1.5,-3"
                fill="none"
                stroke={forkStroke}
                strokeWidth="0.7"
                strokeLinecap="round"
              />
              {/* Fork index tag */}
              <g transform={`rotate(${-(targetAngle - 90 + rotationOffset)}) translate(0, 21)`}>
                <rect
                  x="-10"
                  y="-6"
                  width="20"
                  height="12"
                  rx="4"
                  fill={isHeld ? (deadlocked ? '#fee2e2' : '#ffffff') : 'rgba(15,23,42,0.7)'}
                  stroke={isHeld ? forkStroke : 'none'}
                  strokeWidth="0.8"
                />
                <text
                  y="3"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight="700"
                  fill={isHeld ? (deadlocked ? '#991b1b' : '#0f172a') : '#f8fafc'}
                >
                  F{fork.id}
                </text>
              </g>
            </g>
          );
        })}

        {/* Philosopher Name & State Pills around each chair */}
        {philosophers.map((p, idx) => {
          const angle = seatAngles[idx];
          const rad = degToRad(angle);
          const badgeR = idx === 0 ? 176 : 182;
          const bx = cx + badgeR * Math.cos(rad);
          const by = cy + badgeR * Math.sin(rad);
          const badge = STATE_BADGES[p.state];

          return (
            <g key={`label-${p.id}`} transform={`translate(${bx}, ${by})`}>
              <rect
                x="-41"
                y="-15"
                width="82"
                height="29"
                rx="8"
                fill={badge.bg}
                stroke={badge.border}
                strokeWidth="1.4"
                filter="url(#plateShadow)"
              />
              <text
                y="-2"
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#0f172a"
              >
                {p.name}
              </text>
              <text
                y="9"
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="600"
                fill={badge.text}
              >
                {badge.label}
                {p.hasPermit ? ' • P' : ''}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
