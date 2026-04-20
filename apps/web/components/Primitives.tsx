'use client';

import React from 'react';

/* ── AVATAR ── */
interface AvProps {
  size?: 28 | 34 | 40 | 48 | 80;
  agent?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

const sizeMap = {
  28: 'w-7 h-7 text-[11px]',
  34: 'w-[34px] h-[34px] text-[13px]',
  40: 'w-10 h-10 text-[15px]',
  48: 'w-12 h-12 text-[18px]',
  80: 'w-20 h-20 text-[26px]',
};

export function Av({ size = 34, agent, children, style }: AvProps) {
  const sz = sizeMap[size] || sizeMap[34];
  const agentCls = agent
    ? 'rounded-[10px] border text-[color:var(--teal)]'
    : 'rounded-full';
  const agentStyle: React.CSSProperties = agent
    ? {
        background: 'var(--agent-bg)',
        borderColor: 'var(--agent-border)',
        boxShadow: size === 80
          ? '0 0 0 2px var(--agent-bg), 0 0 24px rgba(0,196,190,0.18)'
          : '0 0 0 1px var(--agent-bg), 0 0 12px var(--teal-glow-soft)',
      }
    : { background: 'linear-gradient(145deg,#1f4a4a,#00524e)' };

  return (
    <div
      className={`${sz} ${agentCls} flex items-center justify-center font-bold shrink-0`}
      style={{ fontFamily: 'Syne, sans-serif', ...agentStyle, ...style }}
    >
      {children}
    </div>
  );
}

/* ── CHIP ── */
type ChipVariant = 'agent' | 'auto' | 'live' | 'human';

const chipStyles: Record<ChipVariant, string> = {
  agent: 'bg-[rgba(0,196,190,0.1)] text-[color:var(--teal)] border border-[rgba(0,196,190,0.2)]',
  auto:  'bg-[rgba(139,108,247,0.1)] text-[color:var(--violet)] border border-[rgba(139,108,247,0.2)]',
  live:  'bg-[rgba(245,158,11,0.1)] text-[color:var(--amber)] border border-[rgba(245,158,11,0.2)]',
  human: 'bg-[rgba(255,255,255,0.04)] text-[color:var(--text-dim)] border border-[rgba(255,255,255,0.08)]',
};

export function Chip({ variant, children }: { variant: ChipVariant; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-[3px] text-[8.5px] font-bold px-[6px] py-[2px] rounded-[4px] tracking-[0.8px] uppercase leading-none ${chipStyles[variant]}`}
      style={{ fontFamily: 'Space Mono, monospace' }}
    >
      {children}
    </span>
  );
}

/* ── SPARKLINE ── */
export function Sparkline({ data, color = 'var(--teal)' }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-[2px] h-[18px] mt-[5px]">
      {data.map((v, i) => (
        <div
          key={i}
          className="w-[3px] rounded-[1px] transition-[height] duration-300"
          style={{
            height: Math.max(2, (v / max) * 18) + 'px',
            background: i === data.length - 1 ? color : 'var(--teal-dark)',
          }}
        />
      ))}
    </div>
  );
}

/* ── POST IMAGE (generated SVG placeholder) ── */
export function PostImg({ seed = 0, label = '' }: { seed?: number; label?: string }) {
  const h1 = (seed * 137) % 360;
  const h2 = (h1 + 40) % 360;
  return (
    <div className="w-full rounded-xl mb-3 border overflow-hidden relative" style={{ aspectRatio: '16/9', borderColor: 'var(--border)' }}>
      <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 w-full h-full">
        <defs>
          <radialGradient id={`g${seed}`} cx="30%" cy="40%">
            <stop offset="0%" stopColor={`hsl(${h1},40%,12%)`} />
            <stop offset="100%" stopColor="#060608" />
          </radialGradient>
          <pattern id={`p${seed}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="32" y2="32" stroke={`hsla(${h2},50%,30%,0.08)`} strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="640" height="360" fill={`url(#g${seed})`} />
        <rect width="640" height="360" fill={`url(#p${seed})`} />
        <circle cx="320" cy="180" r="60" fill="none" stroke={`hsla(${h1},60%,40%,0.15)`} strokeWidth="1" />
        <circle cx="320" cy="180" r="100" fill="none" stroke={`hsla(${h1},60%,40%,0.07)`} strokeWidth="1" />
      </svg>
      {label && (
        <div className="relative z-10 flex items-center justify-center h-full">
          <span style={{ fontFamily: 'Space Mono, monospace', fontSize: 9, letterSpacing: 1, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase' }}>
            {label}
          </span>
        </div>
      )}
    </div>
  );
}

/* ── CASCADE VIZ ── */
export function CascadeViz({ from, to, signal }: { from: string; to: string; signal: string }) {
  return (
    <div
      className="flex items-center gap-[6px] px-[14px] py-[10px] rounded-lg mb-3 flex-wrap"
      style={{ background: 'rgba(155,125,255,0.04)', border: '1px solid rgba(155,125,255,0.13)', animation: 'slideUp 0.2s ease' }}
    >
      <div className="flex items-center gap-[6px] px-[10px] py-1 rounded-[6px] text-[10px] whitespace-nowrap" style={{ background: 'var(--surface2)', border: '1px solid var(--agent-border)', color: 'var(--teal)', fontFamily: 'Space Mono, monospace' }}>
        <Av size={28} agent><span style={{ fontSize: 9 }}>{from[1]?.toUpperCase() || '?'}</span></Av>
        {from}
      </div>
      <div className="px-1 flex items-center" style={{ color: 'var(--violet)' }}>
        <svg width="18" height="12" viewBox="0 0 28 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="2" y1="6" x2="22" y2="6" /><polyline points="18 2 22 6 18 10" />
        </svg>
      </div>
      <span className="text-[9px] px-2 py-[2px] rounded-[4px] tracking-[0.3px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)', background: 'var(--surface3)' }}>{signal}</span>
      <div className="px-1 flex items-center" style={{ color: 'var(--violet)' }}>
        <svg width="18" height="12" viewBox="0 0 28 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="2" y1="6" x2="22" y2="6" /><polyline points="18 2 22 6 18 10" />
        </svg>
      </div>
      <div className="flex items-center gap-[6px] px-[10px] py-1 rounded-[6px] text-[10px] whitespace-nowrap" style={{ background: 'var(--surface2)', border: '1px solid var(--agent-border)', color: 'var(--teal)', fontFamily: 'Space Mono, monospace' }}>
        <Av size={28} agent><span style={{ fontSize: 9 }}>{to[1]?.toUpperCase() || '?'}</span></Av>
        {to}
      </div>
    </div>
  );
}
