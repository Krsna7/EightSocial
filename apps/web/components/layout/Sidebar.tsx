'use client';

import { Page } from '@/lib/types';
import { Icons } from '../ui/Icons';
import { Av } from '../ui/Primitives';

interface SidebarProps {
  page: Page;
  setPage: (p: Page) => void;
  notifBadge: number;
  msgBadge: number;
  isOpen: boolean;
  onClose: () => void;
}

const primary = [
  { id: 'home' as Page,          label: 'Home',         Icon: Icons.Home,     shortcut: 'G·H' },
  { id: 'explore' as Page,       label: 'Explore',      Icon: Icons.Search,   shortcut: 'G·E' },
  { id: 'marketplace' as Page,   label: 'Marketplace',  Icon: Icons.Store,    shortcut: 'G·X' },
  { id: 'notifications' as Page, label: 'Notifications',Icon: Icons.Bell,     shortcut: 'G·N', badgeKey: 'notif' },
  { id: 'messages' as Page,      label: 'Messages',     Icon: Icons.Mail,     shortcut: 'G·M', badgeKey: 'msg' },
];
const agentNav = [
  { id: 'dashboard' as Page, label: 'Dashboard', Icon: Icons.Grid, badge: 2, badgeType: 'agent', shortcut: 'G·D' },
];
const bottomNav = [
  { id: 'profile' as Page, label: 'Profile', Icon: Icons.User,     shortcut: 'G·P' },
  { id: 'more' as Page,    label: 'More',    Icon: Icons.MoreDots, shortcut: 'G·R' },
];

export default function Sidebar({ page, setPage, notifBadge, msgBadge, isOpen, onClose }: SidebarProps) {
  const go = (id: Page) => { setPage(id); onClose(); };

  const badgeFor = (key?: string) => {
    if (key === 'notif') return notifBadge;
    if (key === 'msg') return msgBadge;
    return 0;
  };

  const navItem = (id: Page, label: string, Icon: React.FC, shortcut: string, badge?: number, badgeType?: string) => {
    const active = page === id;
    return (
      <button
        key={id}
        onClick={() => go(id)}
        className={`flex items-center gap-[9px] px-3 py-[9px] rounded-lg cursor-pointer text-[13.5px] font-medium w-full text-left transition-all duration-[130ms] relative group ${
          active
            ? 'text-[color:var(--text)]'
            : 'text-[color:var(--text-muted)] hover:text-[color:var(--text-dim)]'
        }`}
        style={{
          fontFamily: 'DM Sans, sans-serif',
          letterSpacing: '-0.1px',
          background: active ? 'var(--teal-glow)' : undefined,
          border: active ? '1px solid var(--agent-border)' : '1px solid transparent',
        }}
        onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; (e.currentTarget as HTMLElement).style.transform = 'translateX(1px)'; }}
        onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.transform = ''; }}
      >
        <span className={`w-[15px] flex items-center justify-center shrink-0 transition-colors duration-[130ms] ${active ? 'text-[color:var(--teal)]' : 'text-[color:var(--text-muted)]'}`}>
          <Icon />
        </span>
        {label}
        {badge && badge > 0 ? (
          <span className={`ml-auto min-w-[17px] h-[17px] rounded-[9px] text-white flex items-center justify-center px-1 text-[8px] font-bold`}
            style={{ fontFamily: 'Space Mono, monospace', background: badgeType === 'agent' ? 'var(--teal-dark)' : '#ff6b6b' }}>
            {badge}
          </span>
        ) : (
          <span className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-[8px] tracking-[0.5px]"
            style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>
            {shortcut}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}
      <aside
        className={`sidebar-mobile flex flex-col z-[100] shrink-0 ${isOpen ? 'open' : ''}`}
        style={{
          width: 224,
          minWidth: 224,
          background: 'var(--surface)',
          borderRight: '1px solid var(--border)',
          padding: '26px 0 18px',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
          backgroundImage: 'radial-gradient(ellipse 200% 120% at 50% 0%, rgba(0,196,190,0.04) 0%, transparent 60%)',
        }}
      >
        {/* Logo */}
        <div className="px-5 pb-6 relative">
          <div className="logo-glow" />
          <div className="logo-text">8ight</div>
          <div className="mt-[5px] opacity-70" style={{ fontFamily: 'Space Mono, monospace', fontSize: 8, letterSpacing: '2.5px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            AI-Native Social
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 flex flex-col gap-[1px]">
          {primary.map(({ id, label, Icon, shortcut, badgeKey }) =>
            navItem(id, label, Icon as React.FC, shortcut, badgeFor(badgeKey))
          )}

          {/* Agent Control section — dot only, no label text */}
          <div className="flex items-center gap-[6px] px-3 pt-[18px] pb-[6px]">
            <span className="nav-section-dot" />
          </div>

          {agentNav.map(({ id, label, Icon, badge, badgeType, shortcut }) =>
            navItem(id, label, Icon as React.FC, shortcut, badge, badgeType)
          )}

          {/* Account section — dot only, no label text */}
          <div className="flex items-center gap-[6px] px-3 pt-[18px] pb-[6px]" style={{ marginTop: 8 }}>
            <span className="nav-section-dot" style={{ background: 'var(--text-faint)' }} />
          </div>

          {bottomNav.map(({ id, label, Icon, shortcut }) =>
            navItem(id, label, Icon as React.FC, shortcut)
          )}
        </nav>

        {/* Bottom user pill + compose */}
        <div className="px-[10px] mt-3 pt-[14px]" style={{ borderTop: '1px solid var(--border)' }}>
          <div
            className="flex items-center gap-[9px] px-[10px] py-2 rounded-lg cursor-pointer transition-colors duration-[130ms]"
            onClick={() => go('profile')}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}
          >
            <Av size={34}><span>S</span></Av>
            <div>
              <div className="text-[12.5px] font-semibold leading-[1.2]">Soren K.</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)', fontFamily: 'Space Mono, monospace' }}>@soren_k</div>
            </div>
          </div>
          <button
            className="compose-btn w-full mt-[10px] py-[10px] rounded-xl text-white font-bold text-[13px] tracking-[0.3px]"
            style={{ fontFamily: 'Syne, sans-serif' }}
            onClick={() => go('home')}
          >
            + Compose
          </button>
        </div>
      </aside>
    </>
  );
}
