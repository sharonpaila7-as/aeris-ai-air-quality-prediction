import React from 'react';

// Floating oxygen/pollutant bubbles inspired by user reference image
const bubbles = [
  { label: 'PM2.5', sub: 'Fine Dust', size: 'w-24 h-24', top: '14%', left: '46%', delay: '0s', dur: '12s' },
  { label: 'AQI', sub: 'Index', size: 'w-20 h-20', top: '22%', left: '14%', delay: '2s', dur: '14s' },
  { label: 'O₂', sub: 'Pure Air', size: 'w-18 h-18', top: '38%', left: '30%', delay: '1s', dur: '10s' },
  { label: 'PM10', sub: 'Coarse Dust', size: 'w-22 h-22', top: '26%', right: '14%', delay: '3s', dur: '15s' },
  { label: 'NO₂', sub: 'Traffic Gas', size: 'w-16 h-16', top: '56%', left: '7%', delay: '4s', dur: '13s' },
  { label: 'PM2.5', sub: 'Particulate', size: 'w-20 h-20', bottom: '18%', right: '20%', delay: '2.5s', dur: '11s' },
  { label: 'CO₂', sub: 'Biosphere', size: 'w-16 h-16', bottom: '15%', left: '12%', delay: '1.5s', dur: '16s' },
  { label: 'O₃', sub: 'Ozone', size: 'w-16 h-16', top: '10%', right: '35%', delay: '3.5s', dur: '12s' },
  { label: 'Forest', sub: 'Negative Ions', size: 'w-24 h-24', top: '52%', right: '8%', delay: '0.5s', dur: '14s' },
];

// Drifting organic leaves
const driftingLeaves = [
  { left: '10%', delay: '0s', dur: '16s', size: 'w-6 h-6', fill: '#6ee7b7' },
  { left: '28%', delay: '4s', dur: '20s', size: 'w-8 h-8', fill: '#34d399' },
  { left: '55%', delay: '8s', dur: '17s', size: 'w-7 h-7', fill: '#a7f3d0' },
  { left: '76%', delay: '2s', dur: '22s', size: 'w-9 h-9', fill: '#059669' },
  { left: '90%', delay: '6s', dur: '18s', size: 'w-6 h-6', fill: '#10b981' },
];

export default function NatureBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none">
      {/* Real High-Resolution Forest Canopy Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700 scale-105"
        style={{
          backgroundImage: `url('/nature_bg.png')`,
        }}
      />

      {/* Atmospheric Glass Softening Overlay: Keeps text and UI high contrast and floating */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-900/50 to-slate-950/80 backdrop-blur-[1.5px]" />

      {/* Golden Sunbeam Caustic Ray in Canopy */}
      <div className="absolute top-0 left-[35%] w-[45vw] h-[55vh] bg-gradient-to-b from-amber-200/10 via-emerald-300/8 to-transparent blur-3xl transform -rotate-12 pointer-events-none" />

      {/* Floating Organic Leaves Falling Gently */}
      {driftingLeaves.map((leaf, idx) => (
        <div
          key={`leaf-${idx}`}
          className="absolute animate-leaf-drift pointer-events-none opacity-70"
          style={{
            left: leaf.left,
            animationDelay: leaf.delay,
            animationDuration: leaf.dur,
          }}
        >
          <svg viewBox="0 0 24 24" className={`${leaf.size} drop-shadow-md`} fill={leaf.fill}>
            <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z" />
          </svg>
        </div>
      ))}

      {/* Floating Translucent Glass Bubbles */}
      {bubbles.map((b, idx) => (
        <div
          key={`bubble-${idx}`}
          className={`absolute ${b.size} rounded-full flex flex-col items-center justify-center text-center border border-white/60 backdrop-blur-md shadow-[0_8px_32px_0_rgba(255,255,255,0.3)] bg-gradient-to-br from-white/35 via-white/10 to-cyan-400/15 animate-float-slow`}
          style={{
            top: b.top,
            left: b.left,
            right: b.right,
            bottom: b.bottom,
            animationDelay: b.delay,
            animationDuration: b.dur,
          }}
        >
          {/* Bubble 3D Glass Specular Reflection Highlight */}
          <div className="absolute top-2 left-2.5 w-3 h-2 rounded-full bg-white/80 blur-[0.3px]" />
          <div className="absolute bottom-2 right-2.5 w-1.5 h-1.5 rounded-full bg-cyan-200/60 blur-[0.5px]" />
          
          <span className="text-[13px] font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] text-white tracking-wider leading-none">
            {b.label}
          </span>
          <span className="text-[8px] font-bold text-cyan-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] uppercase tracking-tighter mt-0.5">
            {b.sub}
          </span>
        </div>
      ))}

      {/* Corner Botanical Foliage Silhouette Accent (Top Right) */}
      <div className="absolute -top-12 -right-12 w-64 h-64 text-emerald-400/20 pointer-events-none transform rotate-45 animate-gentle-sway">
        <svg viewBox="0 0 100 100" fill="currentColor">
          <path d="M50 0 C60 25 80 40 100 50 C75 60 60 80 50 100 C40 75 25 60 0 50 C25 40 40 25 50 0 Z" />
        </svg>
      </div>
    </div>
  );
}
