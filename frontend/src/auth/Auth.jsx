import React, { useState } from 'react'
import { ArrowRight, Eye, EyeOff, Mail, LockKeyhole, User } from 'lucide-react'
import Brand from '../components/Brand'
import Landscape from './Landscape'

export default function Auth({ onSubmit }) {
  const [signup, setSignup] = useState(false),
    [show, setShow] = useState(false)
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSubmit(Object.fromEntries(new FormData(e.currentTarget)), signup)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main>
      <aside>
        <Brand />
        <div className="headline">
          API traffic,
          <br />
          <em>under control.</em>
        </div>
        <p>
          Track usage, test requests and manage your API limits in one place.
        </p>
        <Landscape />
      </aside>
      <section>
        <form onSubmit={submit} key={String(signup)}>
          <small>Developer console</small>
          <h1>{signup ? 'Create account' : 'Welcome back'}</h1>
          <p>
            {signup
              ? 'Get your API key and 100 requests per day.'
              : 'Sign in to your Rateflow account.'}
          </p>
          {signup && (
            <label>
              Full name
              <div>
                <User />
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Your name"
                  required
                />
              </div>
            </label>
          )}
          <label>
            Email address
            <div>
              <Mail />
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@company.com"
                required
              />
            </div>
          </label>
          <label>
            Password
            <div>
              <LockKeyhole />
              <input
                type={show ? 'text' : 'password'}
                name="password"
                autoComplete={signup ? 'new-password' : 'current-password'}
                placeholder={
                  signup ? 'Choose a password' : 'Enter your password'
                }
                required
              />
              <button
                type="button"
                className="icon"
                aria-label={show ? 'Hide password' : 'Show password'}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy}>
            {busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}{' '}
            <ArrowRight />
          </button>
          <footer>
            {signup ? 'Already have an account?' : 'Don’t have an account?'}{' '}
            <button
              className="link"
              disabled={busy}
              type="button"
              onClick={() => {
                setSignup(!signup)
                setError('')
                setShow(false)
              }}
            >
              {signup ? 'Sign in' : 'Create account'}
            </button>
          </footer>
        </form>
      </section>
    </main>
  )
}
