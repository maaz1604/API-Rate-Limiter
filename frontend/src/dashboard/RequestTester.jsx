import React, { useState } from 'react'
import { KeyRound, Send, ArrowRight } from 'lucide-react'
import { testKey } from '../api/endpoints'
export default function RequestTester({ hasKey, onComplete, openProfile }) {
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)
  async function test(e) {
    e.preventDefault()
    const key = e.target.elements.key.value.trim()
    if (!key) return
    setBusy(true)
    setResult('')
    try {
      setResult((await testKey(key)).message)
    } catch (err) {
      setResult(err.message)
    } finally {
      await onComplete()
      setBusy(false)
    }
  }

  return (
    <article>
      <h2>
        <Send />
        Test request
      </h2>
      <p>GET /api/data · Uses one request on success.</p>
      {hasKey === false ? (
        <button onClick={openProfile}>Create key in Profile</button>
      ) : (
        <form onSubmit={test}>
          <label>
            API key
            <div>
              <KeyRound />
              <input
                type="password"
                name="key"
                placeholder="Paste your API key"
                autoComplete="off"
                required
              />
            </div>
          </label>
          <button disabled={busy}>
            {busy ? 'Sending…' : 'Send request'}
            <ArrowRight />
          </button>
          <button
            type="button"
            className="link profile-link"
            onClick={openProfile}
          >
            View key in Profile
          </button>
          <p role="status">{result}</p>
        </form>
      )}
    </article>
  )
}
