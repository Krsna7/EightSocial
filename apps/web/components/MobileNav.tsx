'use client'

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
    <nav className="fixed bottom-0 left-0 right-0 z-20 flex h-14 items-center justify-around border-t border-zinc-800/50 bg-zinc-950/95 backdrop-blur-sm lg:hidden">
      {links.map(({ href, icon: Icon, label }) => {
        const active = pathname === href
        const showBadge = href === '/notifications' && unreadCount > 0
        return (
          <Link
            key={href}
            href={href}
            aria-label={label}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 p-2 transition-colors',
              active ? 'text-violet-400' : 'text-zinc-600',
            )}
          >
            <div className="relative">
              <Icon className="h-5 w-5" />
              {showBadge && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-500 px-1 text-[10px] font-bold text-white leading-none">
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
