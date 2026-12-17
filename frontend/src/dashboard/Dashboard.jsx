import React, { useState } from 'react'
import { LogOut } from 'lucide-react'
import Brand from '../components/Brand'
import AdminReport from '../admin/AdminReport'
import Plans from '../plans/Plans'
import Profile from '../profile/Profile'
import UsageCard from './UsageCard'
import RequestTester from './RequestTester'
import { useUsage } from './useUsage'

export default function Dashboard({ account, onSignOut }) {
  const { usage, error, refresh, changePlan } = useUsage()
  const { user } = account
  const [active, setActive] = useState('Overview')
  return (
    <div className="dashboard">
      <header>
        <Brand />
        <button onClick={onSignOut}>
          <LogOut /> Sign out
        </button>
      </header>
      <nav aria-label="Account">
        {['Overview', 'Profile', 'Plans'].map((tab) => (
          <button
            key={tab}
            aria-pressed={active === tab}
            onClick={() => setActive(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>
      {error && (
        <p role="alert">
          {error}{' '}
          <button className="link" onClick={refresh}>
            Retry
          </button>
        </p>
      )}
      {active === 'Plans' ? (
        <Plans usage={usage} onChange={changePlan} />
      ) : active === 'Profile' ? (
        <Profile
          user={{ ...user, plan: usage?.plan ?? user.plan }}
          onChange={refresh}
        />
      ) : (
        <>
          <h1>Overview</h1>
          <p>{user.email}</p>

          <div className="grid">
            <UsageCard usage={usage} onRefresh={refresh} />
            <RequestTester
              hasKey={usage?.hasKey}
              onComplete={refresh}
              openProfile={() => setActive('Profile')}
            />
          </div>
          {user.role === 'admin' && <AdminReport />}
        </>
      )}
    </div>
  )
}
