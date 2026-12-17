import React from 'react'
import Auth from './auth/Auth'
import Dashboard from './dashboard/Dashboard'
import { useSession } from './auth/useSession'

export default function App() {
  const { account, signIn, signOut } = useSession()
  if (account === undefined) return <section>Loading console…</section>
  return account ? (
    <Dashboard account={account} onSignOut={signOut} />
  ) : (
    <Auth onSubmit={signIn} />
  )
}
