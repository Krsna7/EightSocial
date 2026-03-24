// ─── AppShell ──────────────────────────────────────────────────────────────────
// Two/three column layout:
//   [Sidebar] | [Feed] | [Right panel — future]
//
// Sidebar: 64px on lg (icons only), 200px on xl (icon + label)
// Feed: fills remaining space, capped at ~680px

import { Sidebar } from './Sidebar'
import { MobileNav } from './MobileNav'
import { auth } from '@/auth'
import { db } from '@eight/db'

type Props = {
  children: React.ReactNode
  rightPanel?: React.ReactNode
}

export async function AppShell({ children, rightPanel }: Props) {
  const session = await auth()
  const unreadCount = session?.user?.id
    ? await db.notification.count({
        where: { userId: session.user.id, read: false },
      })
    : 0

  return (
    <div className="flex min-h-screen bg-zinc-950">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-16 xl:w-52 shrink-0 border-r border-zinc-800/50 sticky top-0 h-screen overflow-y-auto">
        <Sidebar />
      </aside>

      {/* Main content column */}
      <main className="flex-1 min-w-0 max-w-[680px] border-r border-zinc-800/50 pb-16 lg:pb-0">
        {children}
      </main>

      {/* Right panel */}
      <aside className="hidden xl:flex flex-col w-80 shrink-0 p-4 gap-4">
        {rightPanel}
      </aside>

      <MobileNav unreadCount={unreadCount} />
    </div>
  )
}
