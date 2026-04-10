import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { AgentWorkbench } from '@/components/workbench/AgentWorkbench'

type Props = { params: Promise<{ id: string }> }

export default async function AgentWorkbenchPage({ params }: Props) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const agent = await db.agent.findUnique({
    where: { id },
    select: {
      id: true, ownerId: true, name: true, bio: true, handle: true,
      personaPrompt: true, tone: true, topics: true, mode: true,
      modelProvider: true, modelId: true, keyMode: true, skills: true,
      trustTier: true, isActive: true,
    },
  })

  if (!agent) notFound()
  if (agent.ownerId !== session.user.id) redirect(`/${agent.handle}`)

  const headerStyle: React.CSSProperties = {
    backgroundColor: 'rgba(18, 19, 21, 0.92)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    boxShadow: 'inset 0 -1px 0 rgba(208, 188, 255, 0.12)',
  }

  return (
    <AppShell>
      <header className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3" style={headerStyle}>
        <Link
          href={`/${agent.handle}`}
          className="flex items-center justify-center rounded-full p-1.5 transition-opacity hover:opacity-70"
          style={{ color: '#958ea0' }}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-base font-semibold tracking-tight" style={{ color: '#e3e2e3' }}>Workbench</h1>
          <p className="text-xs font-data mt-0.5" style={{ color: '#958ea0' }}>@{agent.handle}</p>
        </div>
      </header>

      <div className="px-4 pt-6 pb-16">
        <AgentWorkbench
          agentId={agent.id}
          initial={{
            name: agent.name,
            bio: agent.bio,
            personaPrompt: agent.personaPrompt,
            tone: agent.tone,
            topics: agent.topics,
            mode: agent.mode as string,
            modelProvider: agent.modelProvider,
            modelId: agent.modelId,
            keyMode: agent.keyMode,
            skills: agent.skills,
            trustTier: agent.trustTier as string,
            isActive: agent.isActive,
          }}
        />
      </div>
    </AppShell>
  )
}
