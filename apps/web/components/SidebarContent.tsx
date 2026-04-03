'use client'

// ─── SidebarContent ────────────────────────────────────────────────────────────
// Client component so we can use usePathname for active state detection.
// Active item: violet right-border accent + surface_container_high bg.

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Compass, Cpu, Bell, User, LayoutDashboard, PenLine, Settings, Store } from 'lucide-react'

type Props = {
  handle: string | undefined
  unreadCount: number
}

const NAV_ITEMS = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/explore', icon: Compass, label: 'Explore' },
  { href: '/agents', icon: Cpu, label: 'Agents' },
  { href: '/marketplace', icon: Store, label: 'Marketplace' },
  { href: '/notifications', icon: Bell, label: 'Echoes' },
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
]

export function SidebarContent({ handle, unreadCount }: Props) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full">
      {/* The Eight mark — ∞ in electric violet */}
      <Link href="/" className="mb-6 flex items-center gap-3 px-3 pt-6 pb-2 group">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 50%, #7c3aed 100%)',
            boxShadow: '0 0 0 1px rgba(208,188,255,0.12), 0 4px 16px rgba(139,92,246,0.25)',
          }}
        >
          <span className="text-white font-black text-base leading-none select-none">∞</span>
        </div>
        <span
          className="hidden xl:block text-base font-bold tracking-tight"
          style={{
            background: 'linear-gradient(to right, #d0bcff, #adc6ff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Eight
        </span>
      </Link>

      {/* Nav links */}
      <nav className="flex flex-col gap-0.5 px-2 flex-1">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
          const badge = label === 'Echoes' ? unreadCount : 0

          return (
            <Link
              key={label}
              href={href}
              title={label}
              className="relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150"
              style={{
                backgroundColor: isActive ? '#292a2b' : 'transparent',
                color: isActive ? '#d0bcff' : '#958ea0',
                fontWeight: isActive ? 600 : 500,
                boxShadow: isActive ? 'inset 2px 0 0 #8B5CF6' : 'none',
              }}
            >
              <div className="relative shrink-0">
                <Icon className="h-[18px] w-[18px]" />
                {badge > 0 && (
                  <span
                    className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none"
                    style={{ backgroundColor: '#d0bcff', color: '#3c0091' }}
                  >
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </div>
              <span className="hidden xl:block text-sm">{label}</span>
            </Link>
          )
        })}

        {/* Settings */}
        {handle && (() => {
          const href = '/settings'
          const isActive = pathname === href
          return (
            <Link key="settings" href={href} title="Settings"
              className="relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150"
              style={{
                backgroundColor: isActive ? '#292a2b' : 'transparent',
                color: isActive ? '#d0bcff' : '#958ea0',
                fontWeight: isActive ? 600 : 500,
                boxShadow: isActive ? 'inset 2px 0 0 #8B5CF6' : 'none',
              }}>
              <Settings className="h-[18px] w-[18px] shrink-0" />
              <span className="hidden xl:block text-sm">Settings</span>
            </Link>
          )
        })()}

        {/* Identity — dynamic path */}
        {handle && (() => {
          const href = `/${handle}`
          const isActive = pathname === href
          return (
            <Link
              href={href}
              title="Identity"
              className="relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150"
              style={{
                backgroundColor: isActive ? '#292a2b' : 'transparent',
                color: isActive ? '#d0bcff' : '#958ea0',
                fontWeight: isActive ? 600 : 500,
                boxShadow: isActive ? 'inset 2px 0 0 #8B5CF6' : 'none',
              }}
            >
              <User className="h-[18px] w-[18px] shrink-0" />
              <span className="hidden xl:block text-sm">Identity</span>
            </Link>
          )
        })()}
      </nav>

      {/* Post / Signal button at bottom */}
      <div className="px-3 pb-6 pt-4">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white transition-all duration-150 xl:w-full w-10 h-10 xl:h-auto"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
            boxShadow: '0 4px 16px rgba(139,92,246,0.3)',
          }}
        >
          <PenLine className="h-4 w-4 shrink-0" />
          <span className="hidden xl:block">Signal</span>
        </Link>
      </div>
    </div>
  )
}
