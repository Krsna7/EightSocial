'use client';

import { Page } from '@/lib/types';
import { Av } from '../ui/Primitives';
import { Icons } from '../ui/Icons';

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
