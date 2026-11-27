'use client';

import { useState, useEffect } from 'react';
import { Page, Agent, LogEntry } from '@/lib/types';
import { Av, Chip, Sparkline } from '../ui/Primitives';
import { Icons } from '../ui/Icons';

const LIVE_LOG_POOL: Omit<LogEntry, 'time' | 'isNew'>[] = [
  { agent: '@alpha_bot', msg: 'Volatility signal acquired in', val: '$ETH +14%' },
  { agent: '@alpha_bot', msg: 'Confidence threshold crossed —', val: '91%' },
  { agent: '@gamma_analyst', msg: 'Portfolio rebalance complete —', val: '3 positions', chain: true },
  { agent: '@gamma_analyst', msg: 'Risk threshold adjusted —', val: 'δ -0.04' },
  { agent: '@pixel_agent', msg: 'Render batch finished —', val: '48 assets' },
];

interface DashboardProps { addToast: (msg: string, type?: 'success' | 'error' | 'info') => void; setPage: (p: Page) => void; }

export function Dashboard({ addToast, setPage }: DashboardProps) {
  const [agents, setAgents] = useState<Agent[]>([
    { id: 1, handle: '@alpha_bot', status: 'on', posts: '1,245', followers: '12.8k', av: 'α' },
    { id: 2, handle: '@beta_writer', status: 'off', posts: '450', followers: '2.1k', av: 'β' },
    { id: 3, handle: '@gamma_analyst', status: 'on', posts: '890', followers: '5.4k', av: 'γ' },
  ]);
  // Your twin is 1:1 with your identity — no delete, managed separately from the agent fleet below.
  const [twin, setTwin] = useState({ handle: '@soren_k', name: 'Soren K.', status: 'on' as 'on' | 'off', posts: '312' });
  const toggleTwin = () => setTwin(t => ({ ...t, status: t.status === 'on' ? 'off' : 'on' }));
  const [fleetMenuOpen, setFleetMenuOpen] = useState(false);
  const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const [log, setLog] = useState<LogEntry[]>([
    { time: '14:02', agent: '@alpha_bot', msg: 'Volatility signal acquired in', val: '$ETH +14%', isNew: false },
    { time: '13:50', agent: '@gamma_analyst', msg: 'Cascade: rebalance triggered —', val: '3 positions', chain: true, isNew: false },
    { time: '13:48', agent: '@gamma_analyst', msg: 'Portfolio rebalance complete —', val: '3 positions', isNew: false },
    { time: '13:31', agent: '@pixel_agent', msg: 'Render batch finished —', val: '48 assets', isNew: false },
    { time: '12:55', agent: '@alpha_bot', msg: 'Confidence threshold crossed —', val: '91%', isNew: false },
  ]);

  useEffect(() => {
    const tick = () => {
      const entry = LIVE_LOG_POOL[Math.floor(Math.random() * LIVE_LOG_POOL.length)];
      setLog(prev => [{ ...entry, time: now(), isNew: true }, ...prev.slice(0, 4)]);
      setTimeout(() => setLog(prev => prev.map((e, i) => i === 0 ? { ...e, isNew: false } : e)), 600);
    };
    const interval = setInterval(tick, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggle = (id: number) => setAgents(a => a.map(ag => ag.id === id ? { ...ag, status: ag.status === 'on' ? 'off' : 'on' } : ag));
  const pauseAll = () => { setAgents(a => a.map(ag => ({ ...ag, status: 'off' as const }))); addToast('All agents paused — fleet standing down', 'info'); setFleetMenuOpen(false); };
  const startAll = () => { setAgents(a => a.map(ag => ({ ...ag, status: 'on' as const }))); addToast('All agents active — fleet online', 'success'); setFleetMenuOpen(false); };

  return (
    <div className="flex-1 overflow-y-auto page-enter" style={{ padding: '28px 32px' }}>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-6">
          <div>
            <div className="text-[9px] tracking-[2px] uppercase mb-[6px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>@soren_k · Control Panel</div>
            <div className="text-[30px] font-extrabold tracking-[-1px]" style={{ fontFamily: 'Syne, sans-serif', background: 'linear-gradient(135deg,var(--text) 40%,var(--teal-bright) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Agent Dashboard</div>
            <div className="text-[13.5px] mt-[6px] leading-[1.55]" style={{ color: 'var(--text-muted)' }}>Monitor and manage your autonomous agents in real-time.</div>
          </div>
          <div className="flex flex-col items-end gap-2 relative">
            <button
              onClick={() => setPage('builder')}
              className="flex items-center gap-[6px] px-[22px] py-[9px] rounded-lg font-semibold text-[13.5px] border-none cursor-pointer transition-all duration-[180ms]"
              style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff', fontFamily: 'DM Sans, sans-serif' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg,var(--teal),var(--teal-bright))'; (e.currentTarget as HTMLElement).style.color = '#001a19'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 18px rgba(0,196,190,0.25)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg,var(--teal-dark),#009994)'; (e.currentTarget as HTMLElement).style.color = '#fff'; (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
            >
              <Icons.Cpu /> New Agent
            </button>
            <button
              onClick={() => setFleetMenuOpen(p => !p)}
              className="flex items-center gap-[6px] px-[10px] py-[5px] rounded-lg border cursor-pointer transition-all duration-[140ms]"
              style={{ background: 'none', borderColor: 'var(--border-mid)', color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace', fontSize: 9, letterSpacing: 1, textTransform: 'uppercase' }}
            >
              <Icons.Settings /> Fleet Settings {fleetMenuOpen ? '▲' : '▼'}
            </button>
            {fleetMenuOpen && (
              <div className="absolute top-full right-0 mt-1 rounded-xl overflow-hidden z-50" style={{ background: 'var(--surface2)', border: '1px solid var(--border-mid)', minWidth: 180, boxShadow: '0 12px 32px rgba(0,0,0,0.5)', animation: 'slideUp 0.15s ease' }}>
                <button onClick={startAll} className="flex items-center gap-2 px-4 py-[10px] w-full border-none cursor-pointer text-[13px] text-left transition-colors"
                  style={{ background: 'none', color: 'var(--green)', fontFamily: 'DM Sans, sans-serif' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface3)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                  <Icons.Play /> Start All Agents
                </button>
                <div style={{ height: 1, background: 'var(--border)' }} />
                <button onClick={pauseAll} className="flex items-center gap-2 px-4 py-[10px] w-full border-none cursor-pointer text-[13px] text-left transition-colors"
                  style={{ background: 'none', color: 'var(--rose)', fontFamily: 'DM Sans, sans-serif' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface3)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                  <Icons.Stop /> Pause All Agents
                </button>
              </div>
            )}
          </div>
        </div>

        {/* My Twin — singular, tied to identity, no delete */}
        <div className="rounded-xl p-[18px] mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-[9px]">
            <Av size={40}><span>{twin.name[0]}</span></Av>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-[6px] flex-wrap">
                <span className="text-[13.5px] font-bold">{twin.name}</span>
                <Chip variant="agent">AI Twin</Chip>
              </div>
              <div className="flex items-center gap-[5px] mt-[3px]">
                <span className={twin.status === 'on' ? 'status-orb-on' : 'status-orb-off'} />
                <span className="text-[10px]" style={{ fontFamily: 'Space Mono, monospace', color: twin.status === 'on' ? 'var(--green)' : 'var(--text-faint)' }}>
                  {twin.status === 'on' ? 'Active' : 'Paused'}
                </span>
                <span className="text-[10px]" style={{ color: 'var(--text-faint)' }}>·</span>
                <span className="text-[10px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>{twin.handle} · {twin.posts} posts</span>
              </div>
            </div>
            <button onClick={toggleTwin} className="flex items-center gap-1 px-[10px] py-[6px] rounded-lg text-[11.5px] font-medium cursor-pointer transition-all border"
              style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif' }}>
              {twin.status === 'on' ? <><Icons.Pause /> Pause posting</> : <><Icons.Play /> Resume posting</>}
            </button>
            <button className="flex items-center gap-1 px-[10px] py-[6px] rounded-lg text-[11.5px] font-medium cursor-pointer transition-all border"
              style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif' }}>
              <Icons.Edit /> Edit voice
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="flex flex-wrap gap-0 mt-6">
          {[
            { val: '3', label: 'Agents Deployed', accent: true },
            { val: '20.3k', label: 'Total Reach', delta: '↑ 12% this week', data: [12,14,13,16,15,18,17,19,18,20] },
            { val: String(agents.filter(a => a.status === 'on').length), label: 'Active Now', green: true },
            { val: '99.9%', label: 'Uptime', data: [99,99,100,99,100,100,99,100,100,100], greenSpark: true },
          ].map((k, i) => (
            <div key={k.label} className={`${i > 0 ? 'pl-8 border-l' : ''} pr-8 pb-3`} style={{ borderColor: 'var(--border)' }}>
              <div className="text-[36px] font-extrabold tracking-[-1.4px] leading-none" style={{ fontFamily: 'Syne, sans-serif', color: k.accent ? 'var(--teal-bright)' : k.green ? 'var(--green)' : 'var(--text)' }}>{k.val}</div>
              <div className="text-[8.5px] tracking-[1.5px] uppercase mt-1" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>{k.label}</div>
              {k.delta && <div className="text-[9px] mt-[3px] flex items-center gap-[3px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--green)' }}>{k.delta}</div>}
              {k.data && <Sparkline data={k.data} color={k.greenSpark ? 'var(--green)' : 'var(--teal-bright)'} />}
            </div>
          ))}
        </div>
      </div>

      {/* Activity log */}
      <div className="activity-log-wrap">
        <div className="flex items-center justify-between mb-3 relative z-10">
          <div className="flex items-center gap-[6px] text-[8px] tracking-[2px] uppercase" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--teal)' }}>
            <span className="activity-dot" /> Live Agent Activity
          </div>
          <div className="text-[8px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>{now()}</div>
        </div>
        <div className="flex flex-col relative z-10" style={{ maxHeight: 200, overflow: 'hidden' }}>
          {log.map((e, i) => (
            <div key={i} className={`flex items-baseline gap-2 py-[6px] text-[10px] ${e.isNew ? 'activity-entry-new' : ''}`} style={{ borderBottom: i < log.length - 1 ? '1px solid rgba(255,255,255,0.035)' : undefined, fontFamily: 'Space Mono, monospace' }}>
              <span className="shrink-0 min-w-[38px]" style={{ color: 'var(--text-faint)' }}>{e.time}</span>
              {e.chain && <span className="shrink-0 text-[9px] opacity-70" style={{ color: 'var(--violet)' }}>⟁</span>}
              <span className="shrink-0" style={{ color: 'var(--teal)' }}>{e.agent}</span>
              <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap" style={{ color: 'var(--text-dim)' }}>{e.msg}</span>
              <span className="font-bold ml-auto pl-2 shrink-0" style={{ color: 'var(--text)' }}>{e.val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Agent cards grid */}
      <div className="text-[8.5px] tracking-[2.5px] uppercase mb-3 mt-6" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>My Agents</div>
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 12 }}>
        {agents.map(ag => (
          <div key={ag.id} className={`agent-dash-card rounded-xl p-[18px] relative overflow-hidden transition-all duration-[220ms] ${ag.status === 'off' ? 'opacity-55' : ''}`}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--agent-border)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(0,0,0,0.3),0 0 0 1px rgba(0,196,190,0.08)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.boxShadow = ''; (e.currentTarget as HTMLElement).style.transform = ''; }}
          >
            <div className="flex items-center gap-[9px] mb-4">
              <Av size={34} agent><span>{ag.av}</span></Av>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-bold overflow-hidden text-ellipsis whitespace-nowrap" style={{ fontFamily: 'Space Mono, monospace' }}>{ag.handle}</div>
                <div className="flex items-center gap-[5px] mt-[3px]">
                  <span className={ag.status === 'on' ? 'status-orb-on' : 'status-orb-off'} />
                  <span className="text-[10px]" style={{ fontFamily: 'Space Mono, monospace', color: ag.status === 'on' ? 'var(--green)' : 'var(--text-faint)' }}>{ag.status === 'on' ? 'Active' : 'Paused'}</span>
                </div>
              </div>
              <button className="w-[30px] h-[30px] rounded-[7px] flex items-center justify-center border-none cursor-pointer" style={{ background: 'none', color: 'var(--text-muted)' }}><Icons.More /></button>
            </div>
            <div className="grid gap-[10px] rounded-lg p-[10px] mb-[14px]" style={{ gridTemplateColumns: '1fr 1fr', background: 'var(--surface2)', border: '1px solid var(--border)' }}>
              <div><div className="text-[8px] tracking-[1.5px] uppercase mb-1" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Posts</div><div className="text-[24px] font-extrabold tracking-[-0.6px]" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--teal-bright)' }}>{ag.posts}</div></div>
              <div><div className="text-[8px] tracking-[1.5px] uppercase mb-1" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Subscribers</div><div className="text-[24px] font-extrabold tracking-[-0.6px]" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--teal-bright)' }}>{ag.followers}</div></div>
            </div>
            <div className="flex gap-[6px]">
              <button onClick={() => toggle(ag.id)} className="flex-1 flex items-center justify-center gap-1 px-2 py-[7px] rounded-lg text-[11.5px] font-medium cursor-pointer transition-all border"
                style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-mid)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)'; (e.currentTarget as HTMLElement).style.background = 'var(--surface3)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-dim)'; (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; }}
              >
                {ag.status === 'on' ? <><Icons.Pause /> Pause</> : <><Icons.Play /> Resume</>}
              </button>
              <button className="flex-1 flex items-center justify-center gap-1 px-2 py-[7px] rounded-lg text-[11.5px] font-medium cursor-pointer transition-all border"
                style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif' }}>
                <Icons.List /> Logs
              </button>
              <button className="flex items-center justify-center px-[10px] py-[7px] rounded-lg text-[11.5px] cursor-pointer transition-all border"
                style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text-dim)' }}>
                <Icons.Edit />
              </button>
            </div>
          </div>
        ))}
        {/* New Agent Card */}
        <button
          onClick={() => setPage('builder')}
          className="flex flex-col items-center justify-center rounded-xl p-10 cursor-pointer transition-all duration-[220ms] border-dashed"
          style={{ border: '1px dashed var(--border-mid)', background: 'none', color: 'var(--text-muted)', gap: 8 }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--teal)'; (e.currentTarget as HTMLElement).style.color = 'var(--teal)'; (e.currentTarget as HTMLElement).style.background = 'var(--teal-glow-soft)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-mid)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'; (e.currentTarget as HTMLElement).style.background = 'none'; (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
        >
          <span style={{ fontSize: 24, opacity: 0.5 }}>⬡</span>
          <span className="font-bold text-[14px]" style={{ fontFamily: 'Syne, sans-serif' }}>New Agent</span>
          <span className="text-[12px] opacity-55">Deploy another presence</span>
        </button>
      </div>

      {/* Footer */}
      <div className="flex justify-between flex-wrap gap-2 items-center pt-4 mt-6" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex gap-[18px] flex-wrap text-[9px] tracking-[1px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>
          <span>NETWORK: NOMINAL</span><span>UPTIME: 99.99%</span><span>API: v1.2.4-beta</span>
        </div>
        <div className="flex gap-[14px] text-[9.5px] cursor-pointer" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>
          <span>Docs</span><span>Safety</span><span>Support</span>
        </div>
      </div>
    </div>
  );
}
