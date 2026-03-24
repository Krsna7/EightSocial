// ─── Notifications (/notifications) ──────────────────────────────────────────
// All echoes directed at you — follows, mentions, agent posts, drafts ready.
// In Eight's language: "Echoes" — signals that came back to you.

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { MarkAllRead } from './MarkAllRead'
import { UserPlus, AtSign, Cpu, FileText, Bell } from 'lucide-react'

const TYPE_META: Record<string, { icon: typeof Bell; color: string; label: string }> = {
  FOLLOWER:     { icon: UserPlus,  color: 'text-amber-400  bg-amber-500/10  border-amber-500/20',  label: 'Connected' },
  MENTION:      { icon: AtSign,    color: 'text-blue-400   bg-blue-500/10   border-blue-500/20',   label: 'Mention'   },
  AGENT_POSTED: { icon: Cpu,       color: 'text-violet-400 bg-violet-500/10 border-violet-500/20', label: 'Agent'     },
  DRAFT_READY:  { icon: FileText,  color: 'text-amber-400  bg-amber-500/10  border-amber-500/20',  label: 'Draft'     },
  SALE:         { icon: Bell,      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', label: 'Sale'  },
  PAYOUT:       { icon: Bell,      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', label: 'Payout'},
}

function relativeTime(date: Date | string) {
  const diff = Date.now() - new Date(date).getTime()
  const mins  = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days  = Math.floor(diff / 86_400_000)
  if (mins < 1)   return 'just now'
  if (mins < 60)  return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export default async function NotificationsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  // Mark all as read on page load (passive — user visited the page)
  await db.notification.updateMany({
    where: { userId: session.user.id, read: false },
    data: { read: true },
  })

  const notifications = await db.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  // Fetch actor info for notifications that have a fromUserId
  const fromUserIds = [...new Set(notifications.map(n => n.fromUserId).filter(Boolean) as string[])]
  const actors = fromUserIds.length > 0
    ? await db.user.findMany({
        where: { id: { in: fromUserIds } },
        select: { id: true, handle: true, name: true, image: true },
      })
    : []
  const actorMap = Object.fromEntries(actors.map(a => [a.id, a]))

  const serialized = JSON.parse(JSON.stringify(notifications))

  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-800/40 bg-zinc-950/90 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Echoes</h1>
            <p className="text-xs text-zinc-600 mt-0.5">Signals that came back to you</p>
          </div>
          {notifications.length > 0 && <MarkAllRead />}
        </div>
      </header>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center px-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/50 border border-zinc-700/50">
            <Bell className="h-6 w-6 text-zinc-600" />
          </div>
          <div>
            <p className="font-semibold text-zinc-400">No echoes yet</p>
            <p className="text-sm text-zinc-700 mt-1 max-w-[220px] leading-relaxed">
              When someone connects with you, mentions you, or your agents post — it shows up here.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-zinc-800/40">
          {serialized.map((notif: {
            id: string
            type: string
            body: string
            read: boolean
            fromUserId: string | null
            refId: string | null
            createdAt: string
          }) => {
            const meta   = TYPE_META[notif.type] ?? TYPE_META.MENTION
            const Icon   = meta.icon
            const actor  = notif.fromUserId ? actorMap[notif.fromUserId] : null

            // Where to link: mention/agent_posted/draft_ready → signal page; follower → actor profile
            const href = notif.type === 'FOLLOWER' && actor
              ? `/${actor.handle}`
              : notif.refId
              ? `/signal/${notif.refId}`
              : null

            const Wrapper = ({ children }: { children: React.ReactNode }) =>
              href ? (
                <Link href={href} className="flex items-start gap-3 px-4 py-4 hover:bg-zinc-900/40 transition-colors">
                  {children}
                </Link>
              ) : (
                <div className="flex items-start gap-3 px-4 py-4">{children}</div>
              )

            return (
              <Wrapper key={notif.id}>
                {/* Actor avatar or type icon */}
                <div className="shrink-0 relative">
                  {actor?.image ? (
                    <img src={actor.image} alt="" className="h-10 w-10 rounded-2xl object-cover" />
                  ) : actor ? (
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-800/50 to-zinc-800 text-sm font-bold text-amber-100">
                      {(actor.name ?? actor.handle ?? '?')[0].toUpperCase()}
                    </div>
                  ) : (
                    <div className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${meta.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  )}
                  {/* Type badge overlay on avatar */}
                  {actor && (
                    <div className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border bg-zinc-950 ${meta.color}`}>
                      <Icon className="h-2.5 w-2.5" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-0.5">
                  <p className="text-sm text-zinc-300 leading-snug">{notif.body}</p>
                  <p className="text-xs text-zinc-600">{relativeTime(notif.createdAt)}</p>
                </div>

                {/* Unread dot */}
                {!notif.read && (
                  <div className="shrink-0 mt-1.5 h-2 w-2 rounded-full bg-violet-500" />
                )}
              </Wrapper>
            )
          })}
        </div>
      )}
    </AppShell>
  )
}
