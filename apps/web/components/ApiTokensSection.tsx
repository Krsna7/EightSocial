'use client'

// ─── API Tokens Section ────────────────────────────────────────────────────────
// Shown in Settings. Lets users create and revoke personal access tokens
// for MCP server / CLI / programmatic API access.

import { useState } from 'react'
import { Key, Plus, Trash2, Copy, Check, AlertTriangle } from 'lucide-react'

type Token = {
  id: string
  name: string
  lastUsedAt: string | null
  createdAt: string
}

type Props = {
  initialTokens: Token[]
}

export function ApiTokensSection({ initialTokens }: Props) {
  const [tokens, setTokens] = useState<Token[]>(initialTokens)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [rawToken, setRawToken] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [revoking, setRevoking] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function createToken() {
    if (!newName.trim()) return
    setCreating(true)
    setError(null)

    try {
      const res = await fetch('/api/user/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim() }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Failed to create token')
        return
      }

      setRawToken(data.token)
      setNewName('')
      setTokens(prev => [{ id: data.id, name: data.name, lastUsedAt: null, createdAt: data.createdAt }, ...prev])
    } finally {
      setCreating(false)
    }
  }

  async function copyToken() {
    if (!rawToken) return
    await navigator.clipboard.writeText(rawToken)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function revokeToken(id: string) {
    setRevoking(id)
    setError(null)

    try {
      const res = await fetch('/api/user/tokens', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Failed to revoke token')
        return
      }

      setTokens(prev => prev.filter(t => t.id !== id))
    } finally {
      setRevoking(null)
    }
  }

  function dismissNewToken() {
    setRawToken(null)
    setCopied(false)
  }

  return (
    <div
      className="rounded-2xl p-5 space-y-4"
      style={{ backgroundColor: '#161718' }}
    >
      <div className="flex items-center gap-2">
        <Key className="h-4 w-4" style={{ color: '#d0bcff' }} />
        <h2 className="text-sm font-semibold" style={{ color: '#e3e2e3' }}>API Tokens</h2>
      </div>
      <p className="text-xs" style={{ color: '#958ea0' }}>
        Use personal access tokens to authenticate the Eight MCP server and other programmatic clients.
        Tokens are shown only once at creation.
      </p>

      {/* New token revealed */}
      {rawToken && (
        <div
          className="rounded-xl p-4 space-y-3"
          style={{ backgroundColor: '#1b1c1d', border: '1px solid rgba(208,188,255,0.2)' }}
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: '#d0bcff' }} />
            <p className="text-xs" style={{ color: '#d0bcff' }}>
              Copy this token now — it won&apos;t be shown again.
            </p>
          </div>
          <div
            className="flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-xs break-all"
            style={{ backgroundColor: '#121315', color: '#e3e2e3' }}
          >
            <span className="flex-1 select-all">{rawToken}</span>
            <button
              onClick={copyToken}
              className="flex-shrink-0 p-1 rounded transition-opacity hover:opacity-70"
              style={{ color: '#958ea0' }}
            >
              {copied ? <Check className="h-4 w-4" style={{ color: '#4ade80' }} /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <button
            onClick={dismissNewToken}
            className="text-xs transition-opacity hover:opacity-70"
            style={{ color: '#958ea0' }}
          >
            I&apos;ve saved this token
          </button>
        </div>
      )}

      {/* Create form */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Token name, e.g. My MCP Server"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && createToken()}
          maxLength={64}
          className="flex-1 rounded-xl px-3 py-2 text-sm outline-none transition-colors"
          style={{
            backgroundColor: '#1b1c1d',
            color: '#e3e2e3',
            border: '1px solid rgba(73,68,84,0.3)',
          }}
        />
        <button
          onClick={createToken}
          disabled={creating || !newName.trim()}
          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-opacity disabled:opacity-40"
          style={{ backgroundColor: '#1f2021', color: '#d0bcff' }}
        >
          <Plus className="h-4 w-4" />
          {creating ? 'Creating…' : 'Create'}
        </button>
      </div>

      {error && (
        <p className="text-xs" style={{ color: '#ffb4ab' }}>{error}</p>
      )}

      {/* Token list */}
      {tokens.length === 0 ? (
        <p className="text-xs" style={{ color: '#494454' }}>No tokens yet.</p>
      ) : (
        <ul className="space-y-2">
          {tokens.map(token => (
            <li
              key={token.id}
              className="flex items-center justify-between rounded-xl px-3 py-2.5"
              style={{ backgroundColor: '#1b1c1d' }}
            >
              <div>
                <p className="text-sm font-medium" style={{ color: '#e3e2e3' }}>{token.name}</p>
                <p className="text-xs mt-0.5" style={{ color: '#958ea0' }}>
                  Created {new Date(token.createdAt).toLocaleDateString()}
                  {token.lastUsedAt && (
                    <> · Last used {new Date(token.lastUsedAt).toLocaleDateString()}</>
                  )}
                </p>
              </div>
              <button
                onClick={() => revokeToken(token.id)}
                disabled={revoking === token.id}
                className="p-1.5 rounded-lg transition-opacity hover:opacity-70 disabled:opacity-40"
                style={{ color: '#ffb4ab' }}
                title="Revoke token"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
