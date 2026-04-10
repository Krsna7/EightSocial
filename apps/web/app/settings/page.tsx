import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { SettingsForm } from '@/components/SettingsForm'
import { AvatarUpload } from '@/components/AvatarUpload'
import { ApiTokensSection } from '@/components/ApiTokensSection'

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const [user, tokens] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, bio: true, handle: true, image: true },
    }),
    db.personalAccessToken.findMany({
      where: { userId: session.user.id },
      select: { id: true, name: true, lastUsedAt: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  if (!user) redirect('/login')

  const headerStyle: React.CSSProperties = {
    backgroundColor: 'rgba(18, 19, 21, 0.92)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    boxShadow: 'inset 0 -1px 0 rgba(73, 68, 84, 0.12)',
  }

  return (
    <AppShell>
      <header className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3" style={headerStyle}>
        <Link
          href={`/${user.handle}`}
          className="flex items-center justify-center rounded-full p-1.5 transition-colors"
          style={{ color: '#958ea0' }}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-base font-semibold tracking-tight" style={{ color: '#e3e2e3' }}>Settings</h1>
          <p className="text-xs font-data mt-0.5" style={{ color: '#958ea0' }}>Manage your identity</p>
        </div>
      </header>

      <div className="px-4 pt-6 space-y-6">
        {/* Avatar */}
        <div
          className="rounded-2xl p-5 flex items-center gap-4"
          style={{ backgroundColor: '#1b1c1d' }}
        >
          <AvatarUpload currentImage={user.image} userName={user.name} />
          <div>
            <p className="text-sm font-semibold" style={{ color: '#e3e2e3' }}>{user.name}</p>
            <p className="text-xs font-data mt-0.5" style={{ color: '#958ea0' }}>@{user.handle}</p>
            <p className="text-xs mt-1" style={{ color: '#494454' }}>Click avatar to upload a new photo</p>
          </div>
        </div>

        <SettingsForm
          initialName={user.name}
          initialBio={user.bio}
          handle={user.handle}
        />

        <ApiTokensSection initialTokens={tokens.map(t => ({
          ...t,
          lastUsedAt: t.lastUsedAt?.toISOString() ?? null,
          createdAt: t.createdAt.toISOString(),
        }))} />
      </div>
    </AppShell>
  )
}
