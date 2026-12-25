import React from 'react';
import { STATES } from '../simulation/constants';

export default function Bookshelf({ philosophers }) {
  // 4 shelves inside the bookcase; distribute the 5 philosopher books on shelves 0..2
  const shelfRows = [
    [philosophers[0], philosophers[1]],
    [philosophers[2], philosophers[3]],
    [philosophers[4]],
    [],
  ];

  return (
    <div className="bookshelf-stage">
      <svg
        viewBox="0 0 230 250"
        className="bookshelf-svg"
        role="img"
        aria-label="Wooden bookshelf storing philosopher books when not thinking"
      >
        <defs>
          <linearGradient id="shelfWood" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6b3410" />
            <stop offset="50%" stopColor="#854418" />
            <stop offset="100%" stopColor="#5e2d0c" />
          </linearGradient>
          <linearGradient id="shelfBack" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#451f07" />
            <stop offset="100%" stopColor="#321605" />
          </linearGradient>
        </defs>

        {/* Ornate Crown Top */}
        <path
          d="M22,28 Q26,18 50,18 Q82,18 96,10 Q115,2 134,10 Q148,18 180,18 Q204,18 208,28 Z"
          fill="url(#shelfWood)"
          stroke="#3e1b06"
          strokeWidth="1.5"
        />
        <rect x="18" y="27" width="194" height="10" rx="2" fill="#733913" stroke="#3e1b06" strokeWidth="1.5" />

        {/* Main Case Outer & Inner Back */}
        <rect x="24" y="37" width="182" height="192" fill="url(#shelfWood)" stroke="#3e1b06" strokeWidth="1.8" />
        <rect x="34" y="43" width="162" height="178" fill="url(#shelfBack)" />

        {/* 4 Shelf Planks */}
        {[86, 130, 174, 218].map((yPos, idx) => (
          <g key={`plank-${idx}`}>
            <rect x="32" y={yPos} width="166" height="7" fill="#7a3d14" stroke="#3e1b06" strokeWidth="1" />
            <line x1="34" y1={yPos + 2} x2="196" y2={yPos + 2} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          </g>
        ))}

        {/* Books per shelf */}
        {shelfRows.map((rowBooks, shelfIdx) => {
          const baseY = 86 + shelfIdx * 44;
          return rowBooks.map((p, bookIdx) => {
            const isCheckedOut = p.state === STATES.THINKING;
            const bx = 46 + bookIdx * 72;
            const by = baseY - 34;

            return (
              <g key={`book-${p.id}`} transform={`translate(${bx}, ${by})`}>
                {isCheckedOut ? (
                  <>
                    <rect
                      x="0"
                      y="2"
                      width="60"
                      height="32"
                      rx="3"
                      fill="rgba(255,255,255,0.06)"
                      stroke="rgba(255,255,255,0.35)"
                      strokeDasharray="3 2"
                      strokeWidth="1"
                    />
                    <text x="30" y="16" textAnchor="middle" fontSize="7.5" fill="#fde68a" fontWeight="600">
                      Reading
                    </text>
                    <text x="30" y="27" textAnchor="middle" fontSize="7" fill="#e2e8f0">
                      ({p.name})
                    </text>
                  </>
                ) : (
                  <>
                    <rect
                      x="0"
                      y="0"
                      width="60"
                      height="34"
                      rx="3"
                      fill={p.bookColor}
                      stroke="#1e293b"
                      strokeWidth="1.2"
                    />
                    <rect x="4" y="4" width="52" height="26" rx="1.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
                    <text x="30" y="15" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#ffffff">
                      {p.name}
                    </text>
                    <text x="30" y="25" textAnchor="middle" fontSize="6.5" fill="rgba(255,255,255,0.88)">
                      On Shelf
                    </text>
                  </>
                )}
              </g>
            );
          });
        })}

        {/* Ornate Feet */}
        <path d="M18,229 L42,229 L36,243 L14,243 Z" fill="#5e2d0c" stroke="#3e1b06" strokeWidth="1.5" />
        <path d="M188,229 L212,229 L216,243 L194,243 Z" fill="#5e2d0c" stroke="#3e1b06" strokeWidth="1.5" />
      </svg>
      <div className="bookshelf-caption">
        Bookshelf — {philosophers.filter((p) => p.state !== STATES.THINKING).length}/5 books shelved
      </div>
    </div>
  );
}
