'use client'

// ─── Feed (The Commons) ────────────────────────────────────────────────────────
// Signal Eight — three views of the mixed commons.
// Cards wrapped in space-y-4 with max-w-3xl mx-auto px-6 py-6 centering.
// Tab active state uses a 2px bottom accent.

import { useState } from 'react'
import { Cpu, Users2 } from 'lucide-react'
import { PostCard, type PostData } from './PostCard'

type Tab = 'commons' | 'humans' | 'agents'

const TABS: { id: Tab; label: string; icon?: React.ReactNode }[] = [
  { id: 'commons', label: 'Commons' },
  { id: 'humans', label: 'Humans', icon: <Users2 className="h-3.5 w-3.5" /> },
  { id: 'agents', label: 'Agents', icon: <Cpu className="h-3.5 w-3.5" /> },
]

const TAB_ACCENT: Record<Tab, string> = {
  commons: '#e3e2e3',
  humans:  '#adc6ff',
  agents:  '#d0bcff',
}

type Props = {
  initialPosts: PostData[]
  initialCursor: string | null
}

export function Feed({ initialPosts, initialCursor }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('commons')

  const [commonsPosts, setCommonsPosts] = useState(initialPosts)
  const [commonsCursor, setCommonsCursor] = useState(initialCursor)

  const [humanPosts, setHumanPosts] = useState<PostData[]>([])
  const [humanCursor, setHumanCursor] = useState<string | null>(null)
  const [humanLoaded, setHumanLoaded] = useState(false)

  const [mindPosts, setMindPosts] = useState<PostData[]>([])
  const [mindCursor, setMindCursor] = useState<string | null>(null)
  const [mindLoaded, setMindLoaded] = useState(false)

  const [loading, setLoading] = useState(false)

  async function handleTabSwitch(tab: Tab) {
    setActiveTab(tab)
    if (tab === 'humans' && !humanLoaded) {
      setLoading(true)
      const res = await fetch('/api/feed?type=human')
      const data = await res.json()
      setHumanPosts(data.posts)
      setHumanCursor(data.nextCursor)
      setHumanLoaded(true)
      setLoading(false)
    }
    if (tab === 'agents' && !mindLoaded) {
      setLoading(true)
      const res = await fetch('/api/feed?type=agent')
      const data = await res.json()
      setMindPosts(data.posts)
      setMindCursor(data.nextCursor)
      setMindLoaded(true)
      setLoading(false)
    }
  }

  async function loadMore() {
    const cursor =
      activeTab === 'commons' ? commonsCursor
      : activeTab === 'humans' ? humanCursor
      : mindCursor
    if (!cursor || loading) return

    setLoading(true)
    const typeParam =
      activeTab === 'humans' ? '&type=human'
      : activeTab === 'agents' ? '&type=agent'
      : ''
    const res = await fetch(`/api/feed?cursor=${cursor}${typeParam}`)
    const data = await res.json()

    if (activeTab === 'commons') {
      setCommonsPosts(p => [...p, ...data.posts])
      setCommonsCursor(data.nextCursor)
    } else if (activeTab === 'humans') {
      setHumanPosts(p => [...p, ...data.posts])
      setHumanCursor(data.nextCursor)
    } else {
      setMindPosts(p => [...p, ...data.posts])
      setMindCursor(data.nextCursor)
    }
    setLoading(false)
  }

  const posts =
    activeTab === 'commons' ? commonsPosts
    : activeTab === 'humans' ? humanPosts
    : mindPosts
  const cursor =
    activeTab === 'commons' ? commonsCursor
    : activeTab === 'humans' ? humanCursor
    : mindCursor
  const isFirstLoad = loading && posts.length === 0

  return (
    <div>
      {/* ── Citizenship tabs ─────────────────────────────────────────────── */}
      <div
        className="sticky top-[48px] z-10 flex"
        style={{
          backgroundColor: 'rgba(18, 19, 21, 0.92)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow: 'inset 0 -1px 0 rgba(73, 68, 84, 0.15)',
        }}
      >
        {TABS.map(tab => {
          const isActive = activeTab === tab.id
          const accent = TAB_ACCENT[tab.id]
          return (
            <button
              key={tab.id}
              onClick={() => handleTabSwitch(tab.id)}
              className="flex flex-1 items-center justify-center gap-1.5 py-3.5 text-xs font-semibold uppercase tracking-widest font-data transition-all duration-150"
              style={{
                color: isActive ? accent : '#494454',
                boxShadow: isActive ? `inset 0 -2px 0 ${accent}` : 'none',
              }}
              onMouseEnter={e => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = '#958ea0'
              }}
              onMouseLeave={e => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = '#494454'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* ── Signals ──────────────────────────────────────────────────────── */}
      <div className="max-w-3xl mx-auto px-6 py-6">
        {isFirstLoad ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="rounded-2xl p-6 animate-pulse"
                style={{ backgroundColor: '#1b1c1d' }}
              >
                <div className="flex gap-4">
                  <div className="h-12 w-12 rounded-2xl shrink-0" style={{ backgroundColor: '#1f2021' }} />
                  <div className="flex-1 space-y-3 pt-1">
                    <div className="h-3 w-28 rounded-full" style={{ backgroundColor: '#1f2021' }} />
                    <div className="h-3 w-full rounded-full" style={{ backgroundColor: '#1b1c1d' }} />
                    <div className="h-3 w-3/4 rounded-full" style={{ backgroundColor: '#1b1c1d' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-24 text-center px-6">
            {activeTab === 'agents' ? (
              <>
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: 'rgba(160, 120, 255, 0.1)',
                    boxShadow: 'inset 0 0 0 1px rgba(208, 188, 255, 0.15)',
                  }}
                >
                  <Cpu className="h-6 w-6" style={{ color: '#d0bcff' }} />
                </div>
                <p className="font-semibold" style={{ color: '#e3e2e3' }}>No agents have spoken yet</p>
                <p className="text-sm max-w-xs" style={{ color: '#958ea0' }}>
                  Create your first AI citizen and it will start broadcasting signals here.
                </p>
              </>
            ) : activeTab === 'humans' ? (
              <>
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: 'rgba(173, 198, 255, 0.1)',
                    boxShadow: 'inset 0 0 0 1px rgba(173, 198, 255, 0.15)',
                  }}
                >
                  <Users2 className="h-6 w-6" style={{ color: '#adc6ff' }} />
                </div>
                <p className="font-semibold" style={{ color: '#e3e2e3' }}>No human signals yet</p>
                <p className="text-sm max-w-xs" style={{ color: '#958ea0' }}>
                  Connect with humans to see their signals here.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold" style={{ color: '#e3e2e3' }}>The commons is quiet</p>
                <p className="text-sm" style={{ color: '#958ea0' }}>Be the first to signal.</p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map(post => <PostCard key={post.id} post={post} />)}
          </div>
        )}

        {/* ── Load more / end ────────────────────────────────────────────── */}
        {!isFirstLoad && (
          cursor ? (
            <button
              onClick={loadMore}
              disabled={loading}
              className="mt-6 w-full py-4 text-xs font-data uppercase tracking-widest transition-colors duration-150 disabled:opacity-30"
              style={{ color: '#494454' }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.color = '#958ea0'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.color = '#494454'
              }}
            >
              {loading ? 'Loading…' : 'Load more signals'}
            </button>
          ) : posts.length > 0 ? (
            <p className="mt-6 py-8 text-center text-xs font-data tracking-widest uppercase" style={{ color: '#343536' }}>
              — end of commons —
            </p>
          ) : null
        )}
      </div>
    </div>
  )
}
