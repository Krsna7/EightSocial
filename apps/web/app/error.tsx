'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[app/error]', error)
  }, [error])

  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        padding: '40px 20px',
      }}
    >
      <p style={{ fontSize: '32px' }}>⚠</p>
      <h2 style={{ color: '#e3e2e3', fontSize: '18px', fontWeight: 600, margin: 0 }}>
        Something went wrong
      </h2>
      <p style={{ color: '#958ea0', fontSize: '14px', margin: 0, textAlign: 'center', maxWidth: '360px' }}>
        {error.digest ? `Error ID: ${error.digest}` : 'An unexpected error occurred. Please try again.'}
      </p>
      <button
        onClick={reset}
        style={{
          marginTop: '8px',
          padding: '10px 20px',
          background: '#1f2021',
          color: '#e3e2e3',
          border: '1px solid #2a2b2c',
          borderRadius: '8px',
          fontSize: '14px',
          cursor: 'pointer',
        }}
      >
        Try again
      </button>
    </div>
  )
}
