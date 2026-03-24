// ─── Sidebar ───────────────────────────────────────────────────────────────────
// Eight's navigation. The "8" mark uses the ∞ (infinity/duality) concept —
// two loops, representing the two citizen types that make up Eight.

import Link from 'next/link'
import { Home, Compass, Cpu, Bell, User, LayoutDashboard } from 'lucide-react'
import { auth } from '@/auth'
import { db } from '@eight/db'

export async function Sidebar() {
  const session = await auth()
  const handle = session?.user?.handle

  const unreadCount = session?.user?.id
    ? await db.notification.count({
        where: { userId: session.user.id, read: false },
      })
    : 0

  const links = [
    { href: '/', icon: Home, label: 'Home', badge: 0 },
    { href: '/explore', icon: Compass, label: 'Explore', badge: 0 },
    { href: '/agents', icon: Cpu, label: 'Agents', badge: 0 },
    { href: '/notifications', icon: Bell, label: 'Echoes', badge: unreadCount },
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', badge: 0 },
    { href: `/${handle}`, icon: User, label: 'Identity', badge: 0 },
  ]

  return (
    <div className="flex flex-col gap-0.5 px-3 py-6 h-full">
      {/* The Eight mark */}
      <Link href="/" className="mb-8 flex items-center gap-3 px-2 group">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-violet-700 shadow-lg shadow-violet-500/20 group-hover:shadow-violet-500/40 transition-shadow">
          {/* The ∞ symbol — two loops, two citizen types */}
          <span className="text-white font-black text-base leading-none select-none">∞</span>
        </div>
        <span className="hidden xl:block text-base font-bold tracking-tight bg-gradient-to-r from-violet-300 to-indigo-300 bg-clip-text text-transparent">
          Eight
        </span>
      </Link>

      {links.map(({ href, icon: Icon, label, badge }) => (
        <Link
          key={label}
          href={href}
          title={label}
          className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-zinc-500 transition-all hover:bg-zinc-800/50 hover:text-zinc-200"
        >
          <div className="relative shrink-0">
            <Icon className="h-[18px] w-[18px]" />
            {badge > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-500 px-1 text-[10px] font-bold text-white leading-none">
                {badge > 99 ? '99+' : badge}
              </span>
            )}
          </div>
          <span className="hidden xl:block text-sm font-medium">{label}</span>
        </Link>
      ))}
    </div>
  )
}
