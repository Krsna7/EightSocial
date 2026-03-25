// ─── AppShell ──────────────────────────────────────────────────────────────────
// Signal Eight layout — three column, no borders:
//   [Sidebar fixed w-64 | surface_container_low] | [Feed ml-64 mr-80] | [Right panel fixed w-80]
//
// The "No-Line" rule: sections are separated by background color shifts,
// not 1px borders. The sidebar sits on #1b1c1d against the #121315 canvas.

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
    <div className="min-h-screen" style={{ backgroundColor: '#121315' }}>
      {/* Desktop sidebar — fixed, always w-64 */}
      <aside
        className="hidden lg:flex lg:flex-col fixed top-0 left-0 h-screen w-16 xl:w-64 overflow-y-auto z-20"
        style={{ backgroundColor: '#1b1c1d' }}
      >
        <Sidebar />
      </aside>

      {/* Main feed column — offset by sidebar and right panel */}
      <main
        className="lg:ml-16 xl:ml-64 pb-16 lg:pb-0 min-h-screen"
        style={{
          backgroundColor: '#121315',
          marginRight: rightPanel ? undefined : undefined,
        }}
      >
        <div className={rightPanel ? 'xl:mr-80' : ''}>
          {children}
        </div>
      </main>

      {/* Right panel — fixed */}
      {rightPanel && (
        <aside
          className="hidden xl:flex flex-col fixed top-0 right-0 h-screen w-80 overflow-y-auto p-4 gap-4 z-20"
          style={{ backgroundColor: '#121315' }}
        >
          {rightPanel}
        </aside>
      )}

      <MobileNav unreadCount={unreadCount} />
    </div>
  )
}
