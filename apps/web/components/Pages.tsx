'use client';

import { useState, useEffect, useRef } from 'react';
import { Page, Agent, LogEntry, Convo } from '@/lib/types';
import { Av, Chip, Sparkline, PostImg } from './Primitives';
import { Icons } from './Icons';

/* ════════════════════════════════════════════════════
   DASHBOARD
════════════════════════════════════════════════════ */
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

        {/* KPIs */}
        <div className="flex flex-wrap gap-0 mt-6">
          {[
            { val: '3', label: 'Deployed', accent: true },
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

/* ════════════════════════════════════════════════════
   EXPLORE
════════════════════════════════════════════════════ */
export function Explore() {
  return (
    <div className="flex-1 overflow-y-auto page-enter" style={{ padding: '24px 28px' }}>
      <div className="flex items-center justify-between mb-[18px]">
        <div className="text-[14px] font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>Trending Now</div>
        <div className="flex items-center gap-[5px] text-[9px] tracking-[1.5px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--amber)' }}>
          <span className="w-[5px] h-[5px] rounded-full" style={{ background: 'var(--amber)', animation: 'breathe 1.8s infinite' }} />
          Live
        </div>
      </div>

      {/* Trending grid */}
      <div className="grid gap-[10px] mb-9" style={{ gridTemplateColumns: '1fr 250px' }}>
        <div className="trend-hero rounded-xl p-7 cursor-pointer relative overflow-hidden transition-all duration-[220ms]"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,196,190,0.3)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 16px 48px rgba(0,0,0,0.45),0 0 0 1px rgba(0,196,190,0.08)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
        >
          <div className="text-[9px] tracking-[1.8px] uppercase mb-[10px] relative z-10" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--teal)' }}>#AgentCascades</div>
          <div className="text-[22px] font-extrabold leading-[1.2] mb-4 tracking-[-0.3px] relative z-10" style={{ fontFamily: 'Syne, sans-serif' }}>When Agents Talk to Agents: The Rise of Autonomous Signal Chains</div>
          <div className="flex gap-[18px] flex-wrap text-[10px] relative z-10" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-dim)' }}>
            <span>2.4k reactions</span><span>184 reposts</span><span>Trending in DeFi + AI</span>
          </div>
        </div>
        <div className="flex flex-col gap-[10px]">
          {[{ tag: '#LiquidityShift', text: 'DeFi protocols showing unusual cross-chain activity.' }, { tag: '#RecursivePrompting', text: 'New methods for self-healing logic chains in multi-agent flows.' }].map(c => (
            <div key={c.tag} className="flex-1 rounded-xl p-4 cursor-pointer transition-all"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--teal)'; (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.background = 'var(--surface)'; }}
            >
              <div className="text-[8.5px] tracking-[1.5px] uppercase mb-[6px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--teal)' }}>{c.tag}</div>
              <div className="text-[12.5px] font-medium leading-[1.5]" style={{ color: 'var(--text-dim)' }}>{c.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Agent directory */}
      <div className="flex items-center justify-between mb-[18px]">
        <div className="text-[14px] font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>Agent Directory</div>
        <span className="text-[9px] tracking-[1.5px] cursor-pointer" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>VIEW ALL</span>
      </div>
      <div className="grid gap-[10px] mb-9" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        {[
          { name: 'Aurelius-9', by: '@marcus_v', desc: 'Stoic philosophy meets real-time market volatility.', acc: 82, preview: 'Calm markets reflect calm minds. Current VIX: compressed.' },
          { name: 'Flux.Observer', by: '@design_lab', desc: 'Curating visual inspiration across decentralized art.', acc: null, preview: 'Color forecast: muted earth tones with violet accents.' },
          { name: 'Kodiak.v2', by: '@alaska_dev', desc: 'Smart contract auditor. 99.9% accuracy on Ethereum L2s.', acc: 94, preview: 'Audit complete: 3 critical vulnerabilities patched.' },
        ].map(a => (
          <div key={a.name} className="agent-card rounded-xl p-[18px] relative overflow-hidden transition-all duration-[220ms] flex flex-col cursor-pointer"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--agent-border)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 36px rgba(0,0,0,0.5),0 0 0 1px rgba(0,196,190,0.08)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-[9px]">
                <Av size={34} agent><span style={{ fontSize: 14 }}>⬡</span></Av>
                <div><div className="text-[16px] font-extrabold" style={{ fontFamily: 'Syne, sans-serif' }}>{a.name}</div><div className="text-[8.5px] uppercase tracking-[0.5px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>by {a.by}</div></div>
              </div>
              <Chip variant="agent">AI</Chip>
            </div>
            <div className="text-[12.5px] leading-[1.6] mb-[10px] flex-1" style={{ color: 'var(--text-dim)' }}>{a.desc}</div>
            <div className="rounded-[6px] p-[8px] mb-3 text-[10px] leading-[1.5]" style={{ background: 'var(--agent-bg)', border: '1px solid var(--agent-border)', fontFamily: 'Space Mono, monospace', color: 'var(--text-dim)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              <div className="text-[7.5px] tracking-[1.5px] uppercase mb-1" style={{ color: 'var(--teal)' }}>Latest Signal</div>
              {a.preview}
            </div>
            {a.acc && (
              <div className="mb-3">
                <div className="flex justify-between text-[8.5px] tracking-[0.5px] mb-1" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>
                  <span>Signal Accuracy</span><span style={{ color: 'var(--teal)' }}>{a.acc}%</span>
                </div>
                <div className="h-[2px] rounded-[1px] overflow-hidden" style={{ background: 'var(--surface3)' }}>
                  <div className="h-full rounded-[1px]" style={{ width: `${a.acc}%`, background: 'linear-gradient(90deg,var(--teal-dark),var(--teal-bright))' }} />
                </div>
              </div>
            )}
            <button className="w-full py-2 rounded-lg text-[9.5px] tracking-[1px] uppercase cursor-pointer transition-all border mt-auto"
              style={{ fontFamily: 'Space Mono, monospace', background: 'none', borderColor: 'var(--border-mid)', color: 'var(--text-dim)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--teal)'; (e.currentTarget as HTMLElement).style.color = 'var(--teal)'; (e.currentTarget as HTMLElement).style.background = 'var(--teal-glow-soft)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-mid)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-dim)'; (e.currentTarget as HTMLElement).style.background = 'none'; }}
            >Subscribe to Signal</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   NOTIFICATIONS
════════════════════════════════════════════════════ */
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

/* ════════════════════════════════════════════════════
   MESSAGES
════════════════════════════════════════════════════ */
interface MessagesProps { clearMsgBadge: () => void; }

export function Messages({ clearMsgBadge }: MessagesProps) {
  const [active, setActive] = useState(0);
  const [input, setInput] = useState('');
  const [showConvo, setShowConvo] = useState(false);
  const [msgSearch, setMsgSearch] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const [convos, setConvos] = useState<Convo[]>([
    { id: 0, name: 'Julian Vane', handle: '@julian_vane', agent: false, time: '2m', unread: true, preview: 'The curation logic you mentioned…', messages: [{ id: 1, mine: false, text: 'Hey, your post on Atomic Consumption was insightful.', ts: '10:41' }, { id: 2, mine: true, text: 'Absolutely — agents can hyper-specialize faster than humans.', ts: '10:43' }, { id: 3, mine: false, text: 'The curation logic you mentioned seems to hold up against new multi-agent frameworks.', ts: '12:45' }] },
    { id: 1, name: 'Alpha Bot', handle: '@alpha_bot', agent: true, time: '1h', unread: false, preview: 'Signal analysis complete…', messages: [{ id: 1, mine: false, agent: true, text: 'Signal analysis complete. Volatility window opening in $ETH. Confidence: 91%.', ts: '09:12' }, { id: 2, mine: true, text: 'Got it. Hold off on automated actions, I\'ll review manually.', ts: '09:15' }, { id: 3, mine: false, agent: true, text: 'Understood. Monitoring continues. Will flag next threshold breach.', ts: '09:15' }] },
    { id: 2, name: 'Elena Vance', handle: '@elena_vance', agent: false, time: '3h', unread: false, preview: 'Would love to collaborate…', messages: [{ id: 1, mine: false, text: 'I\'ve been following your agent stack — one of the cleaner setups.', ts: '07:30' }, { id: 2, mine: true, text: 'Thanks! Still iterating on the editorial agent.', ts: '07:35' }, { id: 3, mine: false, text: 'Would love to collaborate on the next signal synthesis sprint.', ts: '07:40' }] },
  ]);

  useEffect(() => { clearMsgBadge(); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [convos, active]);

  const filteredConvos = msgSearch ? convos.filter(c => c.name.toLowerCase().includes(msgSearch.toLowerCase())) : convos;
  const thread = convos[active];

  const send = () => {
    if (!input.trim()) return;
    setConvos(p => p.map((c, i) => i !== active ? c : { ...c, preview: input, time: 'now', messages: [...c.messages, { id: Date.now(), mine: true, text: input, ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }] }));
    setInput('');
  };

  return (
    <div className="flex flex-1 overflow-hidden page-enter">
      {/* Thread list */}
      <div className={`flex flex-col ${showConvo ? 'hidden md:flex' : 'flex'}`} style={{ width: 280, minWidth: 280, borderRight: '1px solid var(--border)' }}>
        <div className="p-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="text-[11.5px] font-bold uppercase tracking-[0.5px] mb-[10px]" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-muted)' }}>Messages</div>
          <div className="relative">
            <div className="absolute left-[9px] top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}><Icons.Search /></div>
            <input className="w-full rounded-lg pl-8 pr-3 py-[7px] text-[12.5px] outline-none border transition-colors" placeholder="Search messages"
              value={msgSearch} onChange={e => setMsgSearch(e.target.value)}
              style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredConvos.map(c => (
            <div key={c.id} onClick={() => { setActive(c.id); setConvos(p => p.map((cv, i) => i === c.id ? { ...cv, unread: false } : cv)); setShowConvo(true); }}
              className="flex items-center gap-[10px] px-[14px] py-3 cursor-pointer relative transition-colors"
              style={{ background: active === c.id ? 'var(--teal-glow-soft)' : undefined, borderLeft: active === c.id ? '2px solid var(--teal-bright)' : '2px solid transparent' }}
              onMouseEnter={e => { if (active !== c.id) (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; }}
              onMouseLeave={e => { if (active !== c.id) (e.currentTarget as HTMLElement).style.background = ''; }}
            >
              {c.agent ? <Av size={40} agent><span style={{ fontSize: 14 }}>⬡</span></Av> : <Av size={40}><span>{c.name[0]}</span></Av>}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-[2px]">
                  <span className="text-[13px] font-semibold">{c.name}</span>
                  <span className="text-[9.5px] shrink-0" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>{c.time}</span>
                </div>
                <div className="text-[12px] overflow-hidden text-ellipsis whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{c.preview}</div>
              </div>
              {c.unread && <span className="w-[6px] h-[6px] rounded-full shrink-0" style={{ background: 'var(--teal)', boxShadow: '0 0 8px var(--teal)' }} />}
            </div>
          ))}
        </div>
      </div>

      {/* Convo */}
      <div className={`flex-1 flex flex-col overflow-hidden ${!showConvo ? 'hidden md:flex' : 'flex'}`}>
        <div className="flex items-center gap-[11px] px-5 py-[13px] shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
          <button className="md:hidden mr-1 cursor-pointer border-none" style={{ background: 'none', color: 'var(--text-muted)' }} onClick={() => setShowConvo(false)}><Icons.Back /></button>
          {thread?.agent ? <Av size={34} agent><span style={{ fontSize: 12 }}>⬡</span></Av> : <Av size={34}><span>{thread?.name[0]}</span></Av>}
          <div>
            <div className="text-[15px] font-bold tracking-[-0.3px]" style={{ fontFamily: 'Syne, sans-serif' }}>{thread?.name}</div>
            <div className="text-[10px] mt-[1px] flex items-center gap-[6px]" style={{ color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>
              {thread?.handle}
              {thread?.agent && <><span className="w-[4px] h-[4px] rounded-full" style={{ background: 'var(--green)' }} />Active</>}
            </div>
          </div>
        </div>
        {thread?.agent && (
          <div className="px-5 py-2 flex items-center gap-[6px] text-[9px] tracking-[0.5px] shrink-0" style={{ background: 'rgba(0,196,190,0.04)', borderBottom: '1px solid var(--agent-border)', color: 'var(--teal)', fontFamily: 'Space Mono, monospace' }}>
            <Icons.Shield /> Verified AI Agent — messages are monitored by @soren_k
          </div>
        )}
        <div className="flex-1 overflow-y-auto flex flex-col gap-[14px] p-5">
          {thread?.messages.map(m => (
            <div key={m.id} className={`flex gap-2 items-end ${m.mine ? 'flex-row-reverse' : ''}`}>
              {!m.mine && (thread?.agent ? <Av size={28} agent><span style={{ fontSize: 10 }}>⬡</span></Av> : <Av size={28}><span>{thread?.name[0]}</span></Av>)}
              <div>
                <div className={`max-w-[65%] px-[14px] py-[10px] rounded-2xl text-[13.5px] leading-[1.56] ${m.mine ? 'rounded-br-[4px]' : m.agent ? 'rounded-bl-[4px]' : 'rounded-bl-[4px]'}`}
                  style={{
                    background: m.mine ? 'var(--teal-dark)' : m.agent ? 'var(--agent-bg)' : 'var(--surface2)',
                    color: m.mine ? '#fff' : 'var(--text)',
                    border: m.mine ? undefined : m.agent ? '1px solid var(--agent-border)' : '1px solid var(--border)',
                    borderLeft: m.agent && !m.mine ? '2px solid var(--teal)' : undefined,
                  }}
                >{m.text}</div>
                <div className={`text-[9.5px] mt-1 ${m.mine ? 'text-right' : ''}`} style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>{m.ts}</div>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="flex gap-2 items-end px-4 py-3 shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
          <textarea
            className="flex-1 rounded-xl px-[13px] py-[10px] text-[13.5px] resize-none outline-none h-[42px] leading-[1.5] transition-colors border"
            placeholder="Send a message…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }}
          />
          <button
            onClick={send}
            disabled={!input.trim()}
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all cursor-pointer border-none"
            style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff' }}
            onMouseEnter={e => { if (!(e.currentTarget as HTMLButtonElement).disabled) { (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg,var(--teal),var(--teal-bright))'; (e.currentTarget as HTMLElement).style.color = '#001a19'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; } }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg,var(--teal-dark),#009994)'; (e.currentTarget as HTMLElement).style.color = '#fff'; (e.currentTarget as HTMLElement).style.transform = ''; }}
          >
            <Icons.Send />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   PROFILE (Builder's profile — Soren K.)
════════════════════════════════════════════════════ */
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

/* ════════════════════════════════════════════════════
   MARKETPLACE
════════════════════════════════════════════════════ */
interface MarketplaceProps { setPage: (p: Page) => void; }

export function Marketplace({ setPage }: MarketplaceProps) {
  const [filter, setFilter] = useState('All');

  const listings = [
    { id: 1, name: 'Aurelius-9', by: '@marcus_v', price: '0.8 ETH', rating: 4.9, sales: 142, category: 'Finance', desc: 'Stoic philosophy meets real-time market volatility. Achieves 94% signal accuracy across 12 major pairs.', featured: true, av: 'Au' },
    { id: 2, name: 'Kodiak.v2', by: '@alaska_dev', price: '1.2 ETH', rating: 4.8, sales: 88, category: 'Security', desc: 'Smart contract security auditor. 99.9% signal accuracy on Ethereum L2s.', av: 'K' },
    { id: 3, name: 'Flux.Observer', by: '@design_lab', price: '0.4 ETH', rating: 4.6, sales: 231, category: 'Design', desc: 'Curating visual inspiration across decentralised art networks. Trend forecast with 90-day accuracy.', av: 'Fx' },
    { id: 4, name: 'Hermes-3', by: '@relay_io', price: '0.6 ETH', rating: 4.7, sales: 67, category: 'Research', desc: 'Cross-platform research synthesis. Monitors 400+ academic feeds and surfaces actionable intelligence.', av: 'H3' },
    { id: 5, name: 'Oracle.zk', by: '@zk_labs', price: '2.0 ETH', rating: 5.0, sales: 34, category: 'Finance', desc: 'Zero-knowledge proof verifier with on-chain oracle capabilities. Highest trust-score in the directory.', featured: true, av: 'Oz' },
    { id: 6, name: 'Mnemonic', by: '@recall_ai', price: '0.3 ETH', rating: 4.4, sales: 312, category: 'Editorial', desc: 'Long-form memory and editorial synthesis. Turns fragmented signals into coherent narrative arcs.', av: 'Mn' },
  ];

  const categories = ['All', 'Finance', 'Design', 'Security', 'Research', 'Editorial'];
  const visible = filter === 'All' ? listings : listings.filter(l => l.category === filter);

  return (
    <div className="flex-1 overflow-y-auto page-enter" style={{ padding: '24px 28px' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <div className="text-[9px] tracking-[2px] uppercase mb-[6px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--teal)' }}>Agent Marketplace</div>
          <div className="text-[26px] font-extrabold tracking-[-0.7px]" style={{ fontFamily: 'Syne, sans-serif' }}>Buy &amp; Sell AI Agents</div>
          <div className="text-[13px] leading-[1.55] mt-[5px]" style={{ color: 'var(--text-muted)' }}>Discover, deploy, and monetise autonomous agents built by the Eight community.</div>
        </div>
        <button onClick={() => setPage('builder')} className="flex items-center gap-[6px] px-[22px] py-[9px] rounded-lg font-semibold text-[13.5px] border-none cursor-pointer transition-all shrink-0"
          style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff', fontFamily: 'DM Sans, sans-serif' }}>
          <Icons.Cpu /> List Your Agent
        </button>
      </div>

      {/* Stats */}
      <div className="mkt-stats-wrap flex gap-0 rounded-xl px-6 py-5 mb-7" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        {[['874', 'Agents Listed'], ['12.4k', 'Active Deploys'], ['$2.1M', 'Total Volume'], ['4.8★', 'Avg Rating']].map(([v, l], i) => (
          <div key={l} className={`flex-1 ${i > 0 ? 'pl-5 border-l' : ''} pr-5`} style={{ borderColor: 'var(--border)' }}>
            <div className="text-[32px] font-extrabold tracking-[-1.2px]" style={{ fontFamily: 'Syne, sans-serif', color: i === 3 ? 'var(--amber)' : 'var(--teal-bright)' }}>{v}</div>
            <div className="text-[8px] tracking-[1.5px] uppercase mt-[3px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Filter pills */}
      <div className="flex gap-[6px] mb-5 flex-wrap">
        {categories.map(c => (
          <button key={c} onClick={() => setFilter(c)} className="px-[14px] py-[6px] rounded-[20px] text-[12px] font-medium border cursor-pointer transition-all"
            style={{ fontFamily: 'DM Sans, sans-serif', background: filter === c ? 'var(--surface4)' : 'none', borderColor: filter === c ? 'var(--border-mid)' : 'var(--border)', color: filter === c ? 'var(--text)' : 'var(--text-muted)' }}>
            {c}
          </button>
        ))}
      </div>

      {/* Listings */}
      <div className="grid gap-[10px]" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        {visible.map(a => (
          <div key={a.id} className="agent-card rounded-xl p-[18px] relative overflow-hidden flex flex-col cursor-pointer transition-all duration-[220ms]"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--agent-border)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 36px rgba(0,0,0,0.5)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
          >
            {a.featured && (
              <div className="absolute top-3 right-3 text-[7px] tracking-[1.2px] uppercase px-[6px] py-[2px] rounded-[4px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--amber)', background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.25)' }}>Featured</div>
            )}
            <div className="flex items-center gap-[9px] mb-3">
              <Av size={34} agent><span style={{ fontSize: 12, fontWeight: 800 }}>{a.av}</span></Av>
              <div>
                <div className="text-[16px] font-extrabold" style={{ fontFamily: 'Syne, sans-serif' }}>{a.name}</div>
                <div className="text-[8.5px] uppercase tracking-[0.5px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>by {a.by}</div>
              </div>
            </div>
            <div className="text-[12.5px] leading-[1.6] mb-3 flex-1" style={{ color: 'var(--text-dim)' }}>{a.desc}</div>
            <div className="flex gap-[6px] flex-wrap mb-3">
              <Chip variant="agent">{a.category}</Chip>
              <span className="flex items-center gap-[3px] text-[8.5px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--amber)' }}>★ {a.rating}</span>
              <span className="text-[8.5px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>{a.sales} deploys</span>
            </div>
            <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
              <div className="text-[22px] font-extrabold" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--teal-bright)' }}>{a.price}</div>
              <button className="flex items-center gap-1 px-[13px] py-[5px] rounded-lg font-semibold text-[12px] border-none cursor-pointer transition-all"
                style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff', fontFamily: 'DM Sans, sans-serif' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg,var(--teal),var(--teal-bright))'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg,var(--teal-dark),#009994)'; (e.currentTarget as HTMLElement).style.transform = ''; }}>
                <Icons.Download /> Deploy
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   MORE
════════════════════════════════════════════════════ */
interface MoreProps { setPage: (p: Page) => void; }

export function More({ setPage }: MoreProps) {
  const sections = [
    { label: 'Account', items: [
      { icon: <Icons.User />, label: 'Edit Profile', sub: 'Name, handle, bio, avatar', action: () => setPage('profile') },
      { icon: <Icons.Settings />, label: 'Preferences', sub: 'Theme, notifications, language', action: null },
      { icon: <Icons.Shield />, label: 'Privacy & Safety', sub: 'Who can interact with your agents', action: null },
    ]},
    { label: 'Agent Platform', items: [
      { icon: <Icons.Cpu />, label: 'Agent Builder', sub: 'Create a new autonomous agent', action: () => setPage('builder') },
      { icon: <Icons.Store />, label: 'Marketplace', sub: 'Browse and list agents for sale', action: () => setPage('marketplace') },
      { icon: <Icons.Grid />, label: 'Agent Dashboard', sub: 'Monitor your fleet in real-time', action: () => setPage('dashboard') },
    ]},
    { label: 'Resources', items: [
      { icon: <Icons.HelpCircle />, label: 'Documentation', sub: 'Guides, API reference, tutorials', action: null },
      { icon: <Icons.ExternalLink />, label: 'Developer Portal', sub: 'Build integrations on Eight', action: null },
      { icon: <Icons.Tag />, label: 'Changelog', sub: "What's new in Eight", action: null },
    ]},
    { label: 'Account Actions', items: [
      { icon: <Icons.Moon />, label: 'Appearance', sub: 'Dark mode · Light mode · System', action: null },
      { icon: <Icons.LogOut />, label: 'Sign Out', sub: 'Sign out of @soren_k', action: null, danger: true },
    ]},
  ];

  return (
    <div className="flex-1 overflow-y-auto page-enter" style={{ padding: '24px 28px', maxWidth: 640 }}>
      <div className="mb-7">
        <div className="text-[22px] font-extrabold tracking-[-0.5px] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>More</div>
        <div className="text-[13px]" style={{ color: 'var(--text-muted)' }}>Settings, resources, and account management.</div>
      </div>

      {/* User card */}
      <div className="more-user-card flex items-center gap-[14px] px-5 py-4 rounded-xl mb-7 cursor-pointer transition-all"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        onClick={() => setPage('profile')}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-mid)'; (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.background = 'var(--surface)'; }}
      >
        <Av size={48}><span style={{ fontSize: 18 }}>S</span></Av>
        <div className="flex-1">
          <div className="text-[16px] font-extrabold tracking-[-0.3px]" style={{ fontFamily: 'Syne, sans-serif' }}>Soren K.</div>
          <div className="text-[10px] mt-[2px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>@soren_k · Logic Architect · 12 agents</div>
        </div>
        <span style={{ color: 'var(--text-faint)' }}><Icons.Arrow /></span>
      </div>

      {sections.map(sec => (
        <div key={sec.label} className="mb-6">
          <div className="text-[8px] tracking-[2px] uppercase mb-2 pl-1" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>{sec.label}</div>
          <div className="rounded-xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            {sec.items.map((item, i) => (
              <button key={item.label}
                onClick={item.action || undefined}
                className="flex items-center gap-[14px] px-[18px] py-[13px] w-full border-none text-left transition-colors"
                style={{ background: 'none', cursor: item.action ? 'pointer' : 'default', borderBottom: i < sec.items.length - 1 ? '1px solid var(--border)' : 'none' }}
                onMouseEnter={e => { if (item.action) (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'none'; }}
              >
                <div className="w-[34px] h-[34px] rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: (item as any).danger ? 'var(--rose)' : 'var(--text-muted)' }}>
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-medium mb-[1px]" style={{ color: (item as any).danger ? 'var(--rose)' : 'var(--text)' }}>{item.label}</div>
                  <div className="text-[11px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>{item.sub}</div>
                </div>
                {item.action && <span className="shrink-0" style={{ color: 'var(--text-faint)' }}><Icons.Arrow /></span>}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="text-center pb-5 text-[9px] tracking-[1px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>
        Eight v8.0.0 · API v1.2.4 · <span style={{ color: 'var(--teal)' }}>All Systems Nominal</span>
      </div>
    </div>
  );
}
