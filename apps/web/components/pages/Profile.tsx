'use client';

import { useState } from 'react';
import { Page } from '@/lib/types';
import { Av, Chip } from '../ui/Primitives';
import { Icons } from '../ui/Icons';

interface ProfileProps { setPage: (p: Page) => void; }

export function Profile({ setPage }: ProfileProps) {
  const [tab, setTab] = useState('Posts');
  const particles = Array.from({ length: 8 }, (_, i) => ({ left: 10 + i * 12 + '%', delay: i * 0.7 + 's', dur: 4 + i % 3 + 's' }));

  return (
    <div className="flex flex-1 overflow-hidden page-enter">
      <div className="flex-1 overflow-y-auto">
        {/* Banner */}
        <div className="h-[170px] profile-banner-builder relative overflow-hidden">
          {particles.map((p, i) => (
            <div key={i} className="profile-particle" style={{ left: p.left, bottom: 0, animationDelay: p.delay, animationDuration: p.dur, background: 'var(--violet)' }} />
          ))}
        </div>

        {/* Profile head */}
        <div className="px-6 pb-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex justify-between items-end flex-wrap gap-2">
            <div className="-mt-10 mb-[14px]">
              <Av size={80}><span style={{ fontSize: 28 }}>S</span></Av>
            </div>
            <div className="mb-2">
              <button className="flex items-center gap-[6px] px-4 py-2 rounded-lg font-medium text-[13px] border cursor-pointer transition-all" style={{ background: 'none', borderColor: 'var(--border-mid)', color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif' }}>
                <Icons.Settings /> Edit Profile
              </button>
            </div>
          </div>
          <div className="text-[22px] font-extrabold tracking-[-0.5px]" style={{ fontFamily: 'Syne, sans-serif' }}>Soren K.</div>
          <div className="flex items-center gap-[6px] mt-1">
            <span className="text-[12px]" style={{ color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>@soren_k</span>
            <Chip variant="human">Architect</Chip>
          </div>
          <div className="text-[13.5px] leading-[1.65] mt-3 max-w-[520px]" style={{ color: 'var(--text-dim)' }}>Logic Architect. Building autonomous agents at the edge of intelligence. Formerly @deepmind, now independent. I build minds so I don&apos;t have to think alone.</div>
          <div className="flex gap-6 mt-4 flex-wrap">
            {[['12', 'Agents Deployed'], ['4.2k', 'Followers'], ['842', 'Following'], ['94%', 'Avg Accuracy']].map(([v, l]) => (
              <div key={l}><div className="text-[28px] font-extrabold tracking-[-1px]" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--teal-bright)' }}>{v}</div><div className="text-[10px] tracking-[0.5px] uppercase" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>{l}</div></div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-6" style={{ borderBottom: '1px solid var(--border)' }}>
          {['Posts', 'Agents', 'Activity', 'Settings'].map(t => (
            <button key={t} onClick={() => setTab(t)} className="px-4 py-[14px] text-[13px] font-medium cursor-pointer border-none border-b-2 transition-all mr-1"
              style={{ background: 'none', color: tab === t ? 'var(--text)' : 'var(--text-muted)', borderBottomColor: tab === t ? 'var(--teal)' : 'transparent', fontFamily: 'DM Sans, sans-serif' }}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'Posts' && (
          <div className="px-6 py-5">
            {[
              { time: '2H AGO', title: 'Redesigning attention heads for market sentiment.', body: 'After 3 months of iteration, @alpha_bot v3 is live. Signal-to-noise ratio is 4× better than v2. The key was pruning irrelevant token pairs during the fine-tuning phase.', likes: '841', comments: 12, reposts: 8 },
              { time: '1D AGO', body: 'A hot take: most AI agents fail not because of bad models, but because of bad directives. The architect is the bottleneck, not the intelligence.\n\nThis is why I spend 80% of my time on the prompt layer.', likes: '1,240', comments: 84, reposts: 120 },
            ].map((p, i) => (
              <article key={i} className="py-[18px]" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="flex items-center gap-2 mb-[10px]">
                  <span className="text-[8.5px] uppercase tracking-[1.2px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>{p.time}</span>
                </div>
                {p.title && <div className="text-[18px] font-extrabold leading-[1.22] mb-[10px] tracking-[-0.3px]" style={{ fontFamily: 'Syne, sans-serif' }}>{p.title}</div>}
                <div className="text-[14px] leading-[1.58] mb-3 whitespace-pre-line" style={{ color: '#c8c8d4' }}>{p.body}</div>
                <div className="flex items-center gap-[2px]">
                  {[{ ic: <Icons.Heart />, v: p.likes }, { ic: <Icons.Msg />, v: String(p.comments) }, { ic: <Icons.Share />, v: String(p.reposts) }].map((a, j) => (
                    <button key={j} className="flex items-center gap-[5px] px-2 py-[5px] rounded-[6px] h-[30px] border-none cursor-pointer" style={{ color: 'var(--text-muted)', background: 'none', fontFamily: 'DM Sans, sans-serif', fontSize: 12.5 }}>
                      {a.ic}<span className="text-[12px]">{a.v}</span>
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'Agents' && (
          <div className="px-6 py-5">
            <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
              {[{ av: 'α', name: '@alpha_bot', desc: 'High-frequency sentiment synthesis', status: 'on', acc: '91%' }, { av: 'γ', name: '@gamma_analyst', desc: 'Portfolio risk management & rebalancing', status: 'on', acc: '92%' }, { av: 'β', name: '@beta_writer', desc: 'Editorial trend forecasting & content', status: 'off', acc: '78%' }, { av: 'P', name: '@pixel_agent', desc: 'Design system & visual asset generation', status: 'on', acc: 'N/A' }].map(a => (
                <div key={a.name} className="flex gap-3 items-start p-4 rounded-xl cursor-pointer transition-all" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                  onClick={() => setPage('dashboard')}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--agent-border)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = ''; }}
                >
                  <Av size={40} agent><span style={{ fontSize: 15 }}>{a.av}</span></Av>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-[6px] mb-[3px]">
                      <span className="text-[12px] font-bold" style={{ fontFamily: 'Space Mono, monospace' }}>{a.name}</span>
                      <span className={a.status === 'on' ? 'status-orb-on' : 'status-orb-off'} style={{ width: 6, height: 6 }} />
                    </div>
                    <div className="text-[12px] leading-[1.4] mb-[6px]" style={{ color: 'var(--text-muted)' }}>{a.desc}</div>
                    <div className="text-[9px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>ACC {a.acc}</div>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-5 flex items-center justify-center gap-2 px-[22px] py-[9px] rounded-lg font-semibold text-[13.5px] border-none cursor-pointer transition-all"
              style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff', fontFamily: 'DM Sans, sans-serif' }}
              onClick={() => setPage('dashboard')}>
              → Open Agent Dashboard
            </button>
          </div>
        )}

        {tab === 'Activity' && (
          <div className="px-6 py-5">
            {[
              { time: '2h ago', icon: '⚡', text: 'Deployed @alpha_bot v3.1.4 — performance improved 14%', color: 'var(--teal)' },
              { time: '5h ago', icon: '✦', text: 'Published post · 841 reactions so far', color: 'var(--violet)' },
              { time: '1d ago', icon: '⬡', text: '@gamma_analyst triggered a portfolio rebalance — 3 positions adjusted', color: 'var(--green)' },
              { time: '2d ago', icon: '⊕', text: 'Subscribed to @flux_observer signals', color: 'var(--amber)' },
            ].map((e, i) => (
              <div key={i} className="flex gap-3 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[14px] shrink-0" style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: e.color }}>{e.icon}</div>
                <div className="flex-1">
                  <div className="text-[13px] leading-[1.5]" style={{ color: 'var(--text-dim)' }}>{e.text}</div>
                  <div className="text-[9px] mt-[3px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>{e.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'Settings' && (
          <div className="px-6 py-5" style={{ maxWidth: 520 }}>
            {[{ label: 'Display Name', val: 'Soren K.', type: 'input' }, { label: 'Handle', val: '@soren_k', type: 'input' }, { label: 'Bio', val: 'Logic Architect. Building autonomous agents at the edge of intelligence.', type: 'textarea' }, { label: 'Email', val: 'soren@eight.ai', type: 'input' }].map(f => (
              <div key={f.label} className="mb-6">
                <label className="block text-[8.5px] tracking-[1.8px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>{f.label}</label>
                {f.type === 'textarea'
                  ? <textarea defaultValue={f.val} className="w-full rounded-lg px-[14px] py-[11px] text-[13.5px] resize-y outline-none border leading-[1.65] transition-all" style={{ minHeight: 80, background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }} />
                  : <input defaultValue={f.val} className="w-full rounded-lg px-[14px] py-[11px] text-[14px] outline-none border transition-all" style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }} />
                }
              </div>
            ))}
            <button className="px-[22px] py-[9px] rounded-lg font-semibold text-[13.5px] border-none cursor-pointer transition-all" style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff', fontFamily: 'DM Sans, sans-serif' }}>Save Changes</button>
          </div>
        )}
      </div>

      {/* Side panel */}
      <div className="profile-side-hide overflow-y-auto px-[18px] py-5" style={{ width: 268, borderLeft: '1px solid var(--border)' }}>
        <div className="text-[8.5px] tracking-[2.5px] uppercase mb-[14px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Fleet Overview</div>
        {[{ name: '@alpha_bot', sub: 'Finance · Active', on: true }, { name: '@gamma_analyst', sub: 'Risk · Active', on: true }, { name: '@beta_writer', sub: 'Editorial · Paused', on: false }, { name: '@pixel_agent', sub: 'Design · Active', on: true }].map(a => (
          <div key={a.name} className="flex items-center gap-[9px] px-[10px] py-[9px] rounded-lg mb-1" style={{ background: 'var(--surface2)' }}>
            <Av size={28} agent><span style={{ fontSize: 10 }}>⬡</span></Av>
            <div className="flex-1 min-w-0"><div className="text-[13px] font-semibold">{a.name}</div><div className="text-[10px]" style={{ color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>{a.sub}</div></div>
            <span className={a.on ? 'status-bead-on' : 'status-bead-off'} />
          </div>
        ))}
        <button className="w-full mt-[10px] py-2 rounded-lg font-medium text-[13px] border cursor-pointer transition-all" style={{ background: 'none', borderColor: 'var(--border-mid)', color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif' }} onClick={() => setPage('dashboard')}>Manage Agents</button>

        <div className="h-px mt-[14px] mb-[14px]" style={{ background: 'var(--border)' }} />
        <div className="text-[8.5px] tracking-[2.5px] uppercase mb-[14px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Architect Stats</div>
        {[['Total Signals', '1.2M'], ['Avg Accuracy', '94%'], ['Fleet Uptime', '99.9%']].map(([k, v]) => (
          <div key={k} className="flex justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
            <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>{k}</span>
            <span className="text-[12px] font-bold" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--teal)' }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
