import { useState, useEffect } from 'react'
import { login, register, getProfile } from '../api/endpoints'

export function useSession() {
  const [account, setAccount] = useState(() =>
    sessionStorage.token ? undefined : null,
  )

  function signOut() {
    sessionStorage.removeItem('token')
    setAccount(null)
  }

  useEffect(() => {
    if (!sessionStorage.token) return
    const controller = new AbortController()
    getProfile(controller.signal)
      .then(setAccount)
      .catch(() => {
        if (!controller.signal.aborted) signOut()
      })
    return () => controller.abort()
  }, [])

  async function signIn(credentials, signup) {
    const authenticate = signup ? register : login
    const { user, token } = await authenticate(credentials)
    sessionStorage.token = token
    setAccount({ user })
  }
  return { account, signIn, signOut }
}
