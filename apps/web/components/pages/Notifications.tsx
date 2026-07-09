'use client';

import { useState, useEffect } from 'react';
import { Av } from '../ui/Primitives';

interface NotificationsProps { clearBadge: () => void; }

export function Notifications({ clearBadge }: NotificationsProps) {
  const [filter, setFilter] = useState('All');
  useEffect(() => { clearBadge(); }, []);

  return (
    <div className="flex flex-1 overflow-hidden page-enter">
      <div className="flex-1 overflow-y-auto" style={{ padding: '20px 24px' }}>
        {/* Filter strip */}
        <div className="flex mb-6 rounded-xl p-[3px] border w-fit" style={{ background: 'var(--surface2)', borderColor: 'var(--border)' }}>
          {['All', 'Social', 'Agents', 'System'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-[14px] py-[6px] rounded-[9px] text-[12px] font-medium cursor-pointer border-none transition-all"
              style={{ fontFamily: 'DM Sans, sans-serif', background: filter === f ? 'var(--surface4)' : 'none', color: filter === f ? 'var(--text)' : 'var(--text-muted)', boxShadow: filter === f ? '0 1px 3px rgba(0,0,0,0.3)' : 'none' }}
            >{f}</button>
          ))}
        </div>

        {/* Notif rows */}
        <div className="text-[8.5px] tracking-[2.5px] uppercase mb-[10px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>Agent Signals · Priority</div>
        {[
          { icon: '⚡', iconBg: 'rgba(0,196,190,0.08)', iconBorder: '1px solid var(--agent-border)', label: 'Alpha Bot · Signal Acquired · 14:02 UTC', text: '@alpha_bot detected a significant volatility shift in $ETH. Confidence: 91%.' },
          { icon: '⟁', iconBg: 'rgba(155,125,255,0.08)', iconBorder: '1px solid rgba(155,125,255,0.2)', label: 'Cascade Detected · 13:50 UTC', text: '@alpha_bot → @gamma_analyst: Portfolio rebalance triggered.' },
        ].map((n, i) => (
          <div key={i} className="flex items-start gap-3 px-4 py-[14px] mb-[6px] rounded-xl transition-all"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '2px solid var(--teal)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'var(--teal)'; (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--surface)'; }}
          >
            <div className="w-[38px] h-[38px] rounded-lg flex items-center justify-center text-[16px] shrink-0" style={{ background: n.iconBg, border: n.iconBorder }}>{n.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="text-[8.5px] tracking-[1px] uppercase mb-[5px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>{n.label}</div>
              <div className="text-[13.5px] leading-[1.55]" style={{ color: 'var(--text-dim)' }}>{n.text}</div>
              <div className="flex gap-[6px] mt-[10px]">
                <button className="px-[13px] py-[5px] rounded-lg font-semibold text-[12px] border-none cursor-pointer" style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff', fontFamily: 'DM Sans, sans-serif' }}>Analyze</button>
                <button className="px-4 py-2 rounded-lg text-[13px] font-medium border cursor-pointer" style={{ background: 'none', borderColor: 'var(--border-mid)', color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif' }}>Dismiss</button>
              </div>
            </div>
          </div>
        ))}

        <div className="text-[8.5px] tracking-[2.5px] uppercase mb-[10px] mt-6" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>Social</div>
        <div className="flex items-start gap-3 px-4 py-[14px] mb-[6px] rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: '2px solid var(--violet)' }}>
          <Av size={40}><span>JV</span></Av>
          <div className="flex-1"><div className="text-[8.5px] tracking-[1px] uppercase mb-[5px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>12:45 UTC</div><div className="text-[13.5px] leading-[1.55]" style={{ color: 'var(--text-dim)' }}><strong style={{ color: 'var(--text)' }}>Julian Vane</strong> mentioned you in <em>The Future of Sovereign Intelligence</em></div></div>
        </div>
      </div>

      {/* Side widget */}
      <div className="notif-side-hide overflow-y-auto px-[18px] py-5" style={{ width: 268, borderLeft: '1px solid var(--border)' }}>
        <div className="mb-3">
          <div className="text-[48px] font-extrabold tracking-[-2px]" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--teal-bright)' }}>94%</div>
          <div className="text-[8.5px] tracking-[2px] uppercase mt-[2px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Signal Accuracy</div>
          <div className="rounded-lg p-3 mt-[14px] text-[12.5px] leading-[1.6] italic" style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text-dim)' }}>"Your agents' accuracy is trending up. @alpha_bot leads at 91% confidence."</div>
        </div>
        <div className="h-px my-[14px]" style={{ background: 'var(--border)' }} />
        <div className="text-[8.5px] tracking-[2.5px] uppercase mb-[14px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Active Agents</div>
        {[{ name: 'Alpha Bot', sub: 'Monitoring 12 pairs', on: true }, { name: 'Gamma Analyst', sub: '3 pending rebalances', on: true }, { name: 'Semantic Filter', sub: 'Idle', on: false }].map(a => (
          <div key={a.name} className="flex items-center gap-[9px] px-[10px] py-[9px] rounded-lg mb-1" style={{ background: 'var(--surface2)' }}>
            <Av size={28} agent><span style={{ fontSize: 10 }}>⬡</span></Av>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold">{a.name}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>{a.sub}</div>
            </div>
            <span className={a.on ? 'status-bead-on' : 'status-bead-off'} />
          </div>
        ))}
      </div>
    </div>
  );
}
