import React, { useRef, useEffect, useState } from 'react'

export default function ConfirmPlan({
  name,
  limit,
  count,
  onConfirm,
  onCancel,
}) {
  const dialog = useRef(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  async function confirm() {
    setSaving(true)
    setError('')
    try {
      await onConfirm()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }
  return (
    <dialog
      className="plan-dialog"
      ref={dialog}
      aria-labelledby="plan-question"
      onCancel={(e) => {
        e.preventDefault()
        if (!saving) onCancel()
      }}
    >
      <h2 id="plan-question">Switch to {name}?</h2>
      <p>
        Your daily limit will change to {limit.toLocaleString()} requests.
        Today’s {count.toLocaleString()} used requests still count.
      </p>
      <p>
        {count >= limit
          ? 'You have already reached this limit. Requests will be blocked until the daily reset or an upgrade.'
          : (limit - count).toLocaleString() + ' requests will remain today.'}
      </p>
      {error && <p role="alert">{error}</p>}
      <header>
        <button className="link" disabled={saving} onClick={onCancel}>
          Cancel
        </button>
        <button disabled={saving} onClick={confirm}>
          {saving ? 'Saving…' : 'Confirm change'}
        </button>
      </header>
    </dialog>
  )
}
