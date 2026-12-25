import React from 'react';

export default function WaiterFigure({ approach, semaphoreCount, mutexOwner, philosophers, waiterMessage, deadlocked }) {
  let badgeText = '';
  let badgeTone = 'neutral';

  if (approach === 'max4') {
    badgeText = `Semaphore Permits: ${semaphoreCount} / 4`;
    badgeTone = semaphoreCount === 0 ? 'warn' : 'info';
  } else if (approach === 'both') {
    badgeText =
      mutexOwner !== null
        ? `Mutex Check: ${philosophers[mutexOwner].name}`
        : 'Mutex: Unlocked';
    badgeTone = 'info';
  } else if (approach === 'evenodd') {
    badgeText = 'Rule: Even L→R | Odd R→L';
    badgeTone = 'info';
  } else {
    badgeText = deadlocked ? 'DEADLOCKED (No Guard)' : 'No Prevention Guard';
    badgeTone = 'danger';
  }

  return (
    <div className="waiter-stage">
      <div className={`waiter-speech ${deadlocked ? 'speech-danger' : ''}`}>
        <span className="speech-label">Coordinator</span>
        <p className="speech-text">{waiterMessage}</p>
      </div>

      <svg
        viewBox="0 0 140 230"
        className="waiter-svg"
        role="img"
        aria-label="Waiter synchronization coordinator holding notepad"
      >
        {/* Ground shadow */}
        <ellipse cx="70" cy="218" rx="34" ry="7" fill="rgba(15, 23, 42, 0.1)" />

        {/* Shoes */}
        <path d="M46,207 Q42,216 55,216 L65,216 L65,205 Z" fill="#1e293b" />
        <path d="M75,205 L75,216 L86,216 Q98,216 94,207 Z" fill="#1e293b" />

        {/* Dark Trousers */}
        <rect x="49" y="148" width="18" height="60" rx="4" fill="#1e3a5f" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="73" y="148" width="18" height="60" rx="4" fill="#1e3a5f" stroke="#0f172a" strokeWidth="1.5" />

        {/* White Shirt & Torso */}
        <path
          d="M42,74 Q42,64 56,64 L84,64 Q98,64 98,74 L104,116 L90,118 L88,92 L88,124 L52,124 L52,92 L50,118 L36,116 Z"
          fill="#ffffff"
          stroke="#1e293b"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Collar & Red Tie */}
        <polygon points="62,64 70,73 78,64" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.3" />
        <polygon points="67,72 73,72 75,104 70,111 65,104" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.2" />

        {/* White Apron */}
        <path
          d="M46,116 L94,116 L97,168 Q70,174 43,168 Z"
          fill="#f8fafc"
          stroke="#334155"
          strokeWidth="1.6"
        />
        <line x1="50" y1="120" x2="90" y2="120" stroke="#cbd5e1" strokeWidth="1.5" />

        {/* Left & Right Forearms + Hands holding clipboard */}
        <path d="M38,115 Q42,130 56,126" fill="none" stroke="#f4c7a1" strokeWidth="8" strokeLinecap="round" />
        <path d="M102,115 Q98,130 84,126" fill="none" stroke="#f4c7a1" strokeWidth="8" strokeLinecap="round" />

        {/* Notepad / Clipboard */}
        <rect x="55" y="108" width="30" height="32" rx="3" fill="#c28e5c" stroke="#451a03" strokeWidth="1.4" />
        <rect x="59" y="113" width="22" height="23" rx="1.5" fill="#fffbeb" />
        <rect x="64" y="105" width="12" height="5" rx="1.5" fill="#94a3b8" stroke="#334155" strokeWidth="1" />
        <line x1="62" y1="119" x2="78" y2="119" stroke="#64748b" strokeWidth="1.2" />
        <line x1="62" y1="124" x2="76" y2="124" stroke="#64748b" strokeWidth="1.2" />
        <line x1="62" y1="129" x2="74" y2="129" stroke="#64748b" strokeWidth="1.2" />

        {/* Neck */}
        <rect x="64" y="54" width="12" height="12" fill="#f4c7a1" />

        {/* Head */}
        <ellipse cx="70" cy="40" rx="16" ry="19" fill="#f4c7a1" stroke="#1e293b" strokeWidth="1.5" />
        {/* Hair */}
        <path
          d="M53,36 Q52,17 70,17 Q88,17 87,36 Q84,26 74,26 Q62,25 53,36 Z"
          fill="#6d3b1a"
          stroke="#1e293b"
          strokeWidth="1.3"
        />
        {/* Eyes & Smile */}
        <circle cx="64" cy="39" r="1.8" fill="#1e293b" />
        <circle cx="76" cy="39" r="1.8" fill="#1e293b" />
        <path
          d={deadlocked ? 'M64,50 Q70,46 76,50' : 'M64,47 Q70,53 76,47'}
          fill="none"
          stroke="#7c2d12"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      <div className={`waiter-badge badge-${badgeTone}`}>{badgeText}</div>
    </div>
  );
}
