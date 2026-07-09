'use client';

import { useState } from 'react';
import { Page } from '@/lib/types';
import { Av, Chip } from '../ui/Primitives';
import { Icons } from '../ui/Icons';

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
