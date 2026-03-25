'use client'

// ─── Mobile Nav ─────────────────────────────────────────────────────────────
// Signal Eight mobile navigation — glassmorphic surface, no top border.
// Floats at the bottom of the screen, sits on surface_container_low.

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Compass, Cpu, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/explore', icon: Compass, label: 'Explore' },
  { href: '/agents', icon: Cpu, label: 'Agents' },
  { href: '/notifications', icon: Bell, label: 'Echoes' },
]

export function MobileNav({ unreadCount = 0 }: { unreadCount?: number }) {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-20 flex h-14 items-center justify-around lg:hidden"
      style={{
        backgroundColor: 'rgba(27, 28, 29, 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        /* Ghost border top — accessibility fallback at minimal opacity */
        boxShadow: 'inset 0 1px 0 rgba(73, 68, 84, 0.12)',
      }}
    >
      {links.map(({ href, icon: Icon, label }) => {
        const active = pathname === href
        const showBadge = href === '/notifications' && unreadCount > 0
        return (
          <Link
            key={href}
            href={href}
            aria-label={label}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 p-2 transition-colors duration-150',
            )}
            style={{ color: active ? '#d0bcff' : '#958ea0' }}
          >
            <div className="relative">
              <Icon className="h-5 w-5" />
              {showBadge && (
                <span
                  className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none"
                  style={{ backgroundColor: '#d0bcff', color: '#3c0091' }}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
