import { useState, useEffect } from 'react'
import { login, register, getProfile } from '../api/endpoints'

function requireUser(data) {
  if (!data?.user?.email)
    throw new Error('Account details are missing. Please sign in again.')
  return data
}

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
      .then(requireUser)
      .then(setAccount)
      .catch(() => {
        if (!controller.signal.aborted) signOut()
      })
    return () => controller.abort()
  }, [])

  async function signIn(credentials, signup) {
    const authenticate = signup ? register : login
    const { user, token } = requireUser(await authenticate(credentials))
    if (typeof token !== 'string' || !token.trim())
      throw new Error('Missing sign-in token. Please try again.')
    sessionStorage.token = token
    setAccount({ user })
  }
  return { account, signIn, signOut }
}
