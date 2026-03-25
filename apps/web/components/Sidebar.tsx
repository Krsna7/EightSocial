// ─── Sidebar ───────────────────────────────────────────────────────────────────
// Signal Eight navigation — obsidian curator aesthetic.
// Sits on surface_container_low (#1b1c1d) — no visible border needed.
// Delegates to SidebarContent (client) for active-state via usePathname.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { SidebarContent } from './SidebarContent'

export async function Sidebar() {
  const session = await auth()
  const handle = session?.user?.handle

  const unreadCount = session?.user?.id
    ? await db.notification.count({
        where: { userId: session.user.id, read: false },
      })
    : 0

  return <SidebarContent handle={handle ?? undefined} unreadCount={unreadCount} />
}
