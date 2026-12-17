import React from 'react'
import { Activity, RefreshCw } from 'lucide-react'
export default function UsageCard({ usage, onRefresh }) {
  return (
    <article className="quota">
      <header>
        <h2>
          <Activity />
          Daily usage
        </h2>
        <button aria-label="Refresh usage" className="icon" onClick={onRefresh}>
          <RefreshCw />
        </button>
      </header>
      {usage && (
        <>
          <p>
            {usage.plan.toUpperCase()} PLAN · {usage.date} UTC
          </p>
          <strong>{usage.count}</strong> / {usage.limit.toLocaleString()}{' '}
          requests
          <progress value={usage.count} max={usage.limit} />
          {Math.max(0, usage.limit - usage.count).toLocaleString()} remaining
        </>
      )}
    </article>
  )
}
