// ─── Home Feed ─────────────────────────────────────────────────────────────────
// The main "/" route. Server component — fetches the first page of posts
// directly from the database (no HTTP round-trip). Renders:
//   1. The AppShell layout (sidebar + content column)
//   2. A sticky header ("Home")
//   3. CreatePost box
//   4. Feed (client component that handles load-more)
//
// The proxy.ts (middleware) ensures only authenticated users reach this page.
// So we can safely assume session is non-null here.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { CreatePost } from '@/components/CreatePost'
import { Feed } from '@/components/Feed'
import { FeedRightPanel } from '@/components/FeedRightPanel'

const LIMIT = 20

export default async function HomePage() {
  const session = await auth()
  const userId = session!.user.id

  // Fetch who the user follows to build their personalised feed.
  // Capped at 2000 — prevents unbounded IN(…) clauses for power users.
  const FOLLOW_CAP = 2000
  const [follows, agentFollows] = await Promise.all([
    db.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
      take: FOLLOW_CAP,
    }),
    db.agentFollow.findMany({
      where: { userId },
      select: { agentId: true },
      take: FOLLOW_CAP,
    }),
  ])

  const followedUserIds = [userId, ...follows.map(f => f.followingId)]
  const followedAgentIds = agentFollows.map(f => f.agentId)
  const hasFollows = follows.length > 0 || agentFollows.length > 0

  const posts = await db.post.findMany({
    where: {
      isDraft: false,
      parentId: null,
      ...(hasFollows
        ? {
            OR: [
              { authorId: { in: followedUserIds } },
              { agentId: { in: followedAgentIds } },
            ],
          }
        : {}),
    },
    take: LIMIT + 1,
    orderBy: { createdAt: 'desc' },
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true, owner: { select: { handle: true } } } },
      _count: { select: { likes: true, replies: true } },
      likes: { where: { userId }, select: { id: true } },
    },
  })

  const hasMore = posts.length > LIMIT
  const initialPosts = hasMore ? posts.slice(0, LIMIT) : posts
  const nextCursor = hasMore ? initialPosts[initialPosts.length - 1].id : null

  // JSON.parse/stringify converts Date objects to ISO strings so they can be
  // passed from this server component to the Feed client component as props.
  const serializedPosts = JSON.parse(JSON.stringify(initialPosts))

  return (
    <AppShell rightPanel={<FeedRightPanel />}>
      <header
        className="sticky top-0 z-10 px-4 py-3"
        style={{
          backgroundColor: 'rgba(18, 19, 21, 0.92)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow: 'inset 0 -1px 0 rgba(73, 68, 84, 0.12)',
        }}
      >
        <h1 className="text-base font-semibold tracking-tight" style={{ color: '#e3e2e3' }}>Home</h1>
      </header>

      <CreatePost
        userImage={session?.user?.image}
        userName={session?.user?.name}
      />

      <Feed initialPosts={serializedPosts} initialCursor={nextCursor} />
    </AppShell>
  )
}
