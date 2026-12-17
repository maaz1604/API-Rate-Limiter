import React from 'react'
export default function Landscape() {
  return (
    <svg
      className="land"
      viewBox="0 0 700 460"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 64 }, (_, i) => (
        <path
          key={i}
          stroke="currentColor"
          fill="none"
          opacity={1 - i * 0.011}
          d={`M-20 ${190 + i * 5} C180 ${-130 + i * 10} 280 ${470 - i * 4} 460 ${205 + i * 2} S680 ${-20 + i * 7} 760 ${70 + i * 6}`}
        />
      ))}
    </svg>
  )
}
