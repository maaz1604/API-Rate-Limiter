import React, { useState } from 'react'
import { Copy, Eye, EyeOff, KeyRound } from 'lucide-react'
import { fetchKey, setupKey } from '../api/endpoints'
import LegacyKey from './LegacyKey'
import './profile.css'

export default function Profile({ user, onChange }) {
  const [details, setDetails] = useState(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const key = details?.apiKey

  async function load(action, value) {
    setBusy(true)
    setError('')
    try {
      setDetails(await (action ? setupKey(action, value) : fetchKey()))
      if (action) await onChange()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(key)
      setCopied(true)
      setError('')
    } catch {
      setError('Select and copy your key manually.')
    }
  }

  return (
    <>
      <h1>Profile</h1>
      <p>
        {user.name} · {user.email} · {user.plan} plan
      </p>
      <article>
        <h2>
          <KeyRound />
          API key
        </h2>
        <p>Keep this key private. Use it in the x-api-key header.</p>
        <code>{key || '•••• •••• •••• ••••'}</code>
        {key ? (
          <div className="key-actions">
            <button
              onClick={() => {
                setDetails(null)
                setCopied(false)
                setError('')
              }}
            >
              <EyeOff /> Hide key
            </button>
            <button className="link" onClick={copy}>
              <Copy />
              {copied ? 'Copied' : 'Copy key'}
            </button>
          </div>
        ) : details ? (
          <LegacyKey hasKey={details.hasKey} busy={busy} submit={load} />
        ) : (
          <button disabled={busy} onClick={() => load()}>
            <Eye /> Show key
          </button>
        )}
        {error && <p role="alert">{error}</p>}
      </article>
    </>
  )
}
