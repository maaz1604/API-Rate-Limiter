import React, { useState } from 'react'
import { Check, ArrowDown, ArrowUp } from 'lucide-react'
import ConfirmPlan from './ConfirmPlan'
import './plans.css'

const title = (name) => name[0].toUpperCase() + name.slice(1)

export default function Plans({ usage, onChange }) {
  const [selection, select] = useState(null)
  const [notice, setNotice] = useState('')
  if (!usage?.plans) return <p role="status">Loading plans…</p>
  return (
    <>
      <h1>Plans</h1>
      <p>
        Choose your daily request limit. Changes take effect immediately. No
        payment is required.
      </p>
      {notice && (
        <p className="plan-notice" role="status">
          {notice}
        </p>
      )}
      <div className="plans">
        {Object.entries(usage.plans).map(([name, limit]) => {
          const current = name === usage.plan
          const upgrade = limit > usage.limit
          const Icon = current ? Check : upgrade ? ArrowUp : ArrowDown
          return (
            <article key={name} className={current ? 'selected' : ''}>
              <h2>{title(name)}</h2>
              <strong>{limit.toLocaleString()}</strong>
              <p>requests per day</p>
              <button
                disabled={current}
                onClick={() => {
                  setNotice('')
                  select(name)
                }}
              >
                <Icon />
                {current
                  ? 'Current plan'
                  : (upgrade ? 'Upgrade to ' : 'Downgrade to ') + title(name)}
              </button>
            </article>
          )
        })}
      </div>
      {selection && (
        <ConfirmPlan
          name={title(selection)}
          limit={usage.plans[selection]}
          count={usage.count}
          onCancel={() => select(null)}
          onConfirm={async () => {
            await onChange(selection)
            setNotice(title(selection) + ' is now your active plan.')
            select(null)
          }}
        />
      )}
    </>
  )
}
