import React from 'react'
export default function LegacyKey({ hasKey, busy, submit }) {
  if (!hasKey)
    return (
      <button disabled={busy} onClick={() => submit('create')}>
        Create key
      </button>
    )
  return (
    <>
      <p>
        Your original key was stored as a one-way hash. Paste it below to make
        it available in Profile.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit('save', e.currentTarget.elements.existing.value.trim())
        }}
      >
        <label>
          Existing API key
          <div>
            <input
              name="existing"
              type="password"
              autoComplete="off"
              required
            />
          </div>
        </label>
        <button disabled={busy}>Save existing key</button>
      </form>
      <button
        className="link profile-link"
        disabled={busy}
        onClick={() => {
          if (
            window.confirm(
              'Replace your key? Your old key will stop working immediately. Update any apps that use it.',
            )
          )
            submit('replace')
        }}
      >
        Lost your key? Replace it
      </button>
    </>
  )
}
