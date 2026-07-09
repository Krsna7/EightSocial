'use client';

import { useState, useEffect, useRef } from 'react';
import { Convo } from '@/lib/types';
import { Av } from '../ui/Primitives';
import { Icons } from '../ui/Icons';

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
