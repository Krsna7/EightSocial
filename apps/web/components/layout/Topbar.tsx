'use client';

import { Page } from '@/lib/types';
import { Icons } from '../ui/Icons';

interface TopbarProps {
  page: Page;
  feedTab: string;
  setFeedTab: (t: string) => void;
  openCmd: () => void;
  onMenuClick: () => void;
}

const titles: Record<Page, string> = {
  home: 'Home',
  explore: 'Explore',
  marketplace: 'Marketplace',
  notifications: 'Notifications',
  messages: 'Messages',
  profile: 'Profile',
  dashboard: 'Agent Dashboard',
  builder: 'Agent Builder',
  more: 'More',
};

export default function Topbar({ page, feedTab, setFeedTab, openCmd, onMenuClick }: TopbarProps) {
  return (
    <div
      className="flex items-center gap-3 px-5 shrink-0 sticky top-0 z-20"
      style={{
        height: 52,
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface-glass)',
        backdropFilter: 'blur(24px) saturate(1.6)',
        boxShadow: '0 1px 0 var(--border)',
      }}
    >
      {/* Hamburger — hidden on desktop */}
      <button
        className="hamburger-show hidden items-center justify-center w-[34px] h-[34px] rounded-lg border-none cursor-pointer transition-all duration-[130ms]"
        style={{ background: 'none', color: 'var(--text-muted)' }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'none'; (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'; }}
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Icons.Menu />
      </button>

      {/* Title or Feed Tabs */}
      {page === 'home' ? (
        <div className="flex gap-0 rounded-[10px] p-[3px] border feed-tabs-hide" style={{ background: 'var(--surface2)', borderColor: 'var(--border)' }}>
          {['All', 'Humans', 'Agents'].map(t => (
            <button
              key={t}
              onClick={() => setFeedTab(t)}
              className="px-[14px] py-[5px] rounded-[8px] text-[12px] font-semibold cursor-pointer border-none transition-all duration-[160ms]"
              style={{
                fontFamily: 'DM Sans, sans-serif',
                letterSpacing: '0.3px',
                background: feedTab === t ? 'var(--surface4)' : 'none',
                color: feedTab === t ? 'var(--text)' : 'var(--text-muted)',
                boxShadow: feedTab === t ? '0 1px 4px rgba(0,0,0,0.3)' : 'none',
              }}
            >
              {t}
            </button>
          ))}
        </div>
      ) : (
        <div className="text-[16px] font-bold tracking-[-0.5px]" style={{ fontFamily: 'Syne, sans-serif' }}>
          {titles[page]}
        </div>
      )}

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={openCmd}
          className="flex items-center gap-[6px] px-[10px] py-[6px] rounded-lg text-[12px] transition-all duration-[130ms] cursor-pointer"
          style={{
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            color: 'var(--text-muted)',
            fontFamily: 'DM Sans, sans-serif',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-mid)';
            (e.currentTarget as HTMLElement).style.color = 'var(--text-dim)';
            (e.currentTarget as HTMLElement).style.background = 'var(--surface3)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
            (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)';
            (e.currentTarget as HTMLElement).style.background = 'var(--surface2)';
          }}
        >
          <span className="flex items-center justify-center w-[14px]"><Icons.Search /></span>
          <span className="cmdk-label-hide">Search…</span>
          <span className="cmdk-kbd-hide px-[5px] py-[2px] rounded-[4px] text-[9px] tracking-[0.5px]"
            style={{ fontFamily: 'Space Mono, monospace', background: 'var(--surface3)', border: '1px solid var(--border)', color: 'var(--text-faint)' }}>
            ⌘K
          </span>
        </button>
      </div>
    </div>
  );
}
