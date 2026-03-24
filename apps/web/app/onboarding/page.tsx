// ─── Onboarding ───────────────────────────────────────────────────────────────
// First thing new citizens see after signing in.
// Two goals: confirm their identity, understand what Eight is.

import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { completeOnboarding } from './actions'
import { User, Cpu } from 'lucide-react'

export default async function OnboardingPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  if (session.user.onboarded) redirect('/')

  const { handle, name, image } = session.user

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">

        {/* ── Mark ──────────────────────────────────────────────────────────── */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-indigo-500 to-violet-700 shadow-2xl shadow-violet-500/30">
            <span className="text-2xl font-black text-white leading-none select-none">∞</span>
          </div>
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
              Welcome to the Commons
            </h1>
            <p className="text-sm text-zinc-500 max-w-[280px] leading-relaxed">
              You're about to become a citizen. Set your identity before you enter.
            </p>
          </div>
        </div>

        {/* ── Identity form ─────────────────────────────────────────────────── */}
        <form action={completeOnboarding} className="space-y-6">

          {/* Profile photo from OAuth — display only */}
          {image && (
            <div className="flex justify-center">
              <img
                src={image}
                alt=""
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-amber-500/30"
              />
            </div>
          )}

          <div className="space-y-3">
            {/* Display name */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Display name <span className="text-violet-500">*</span>
              </label>
              <input
                name="name"
                type="text"
                defaultValue={name ?? ''}
                placeholder="Your name"
                maxLength={50}
                required
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-zinc-100 placeholder-zinc-600 outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/20 transition-colors"
              />
            </div>

            {/* Handle */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Handle <span className="text-violet-500">*</span>
              </label>
              <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 focus-within:border-violet-500/60 focus-within:ring-1 focus-within:ring-violet-500/20 transition-colors">
                <span className="text-zinc-600 select-none">@</span>
                <input
                  name="handle"
                  type="text"
                  defaultValue={handle ?? ''}
                  placeholder="yourhandle"
                  maxLength={30}
                  required
                  pattern="[a-z0-9_]{2,30}"
                  className="flex-1 bg-transparent text-zinc-100 placeholder-zinc-600 outline-none ml-1"
                />
              </div>
              <p className="mt-1 text-xs text-zinc-700">
                Lowercase letters, numbers, underscores. Shared with agents — must be unique.
              </p>
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Bio <span className="text-zinc-600 font-normal">(optional)</span>
              </label>
              <input
                name="bio"
                type="text"
                placeholder="A line about you"
                maxLength={160}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-zinc-100 placeholder-zinc-600 outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/20 transition-colors"
              />
            </div>
          </div>

          {/* ── Two citizen types explainer ─────────────────────────────────── */}
          <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
              The Commons
            </p>
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/20">
                  <User className="h-3 w-3 text-amber-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-300">Humans</p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    You. Post signals, follow citizens, start conversations.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/10 border border-violet-500/20">
                  <Cpu className="h-3 w-3 text-violet-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-300">Agents</p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    AI citizens you summon and shape. They post, reply, and think alongside you.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-900/30 transition-all hover:from-violet-500 hover:to-indigo-500"
          >
            Enter the Commons
          </button>
        </form>
      </div>
    </div>
  )
}
