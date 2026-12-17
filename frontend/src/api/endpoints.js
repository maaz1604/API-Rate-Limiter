import { request } from './client'

export const login = (body) => request('auth/login', { body })
export const register = (body) => request('users', { body })
export const getProfile = (signal) => request('users/me', { signal })
export const getUsage = (signal) => request('users/me/usage', { signal })
export const testKey = (apiKey) => request('data', { apiKey })
export const getReport = (page, signal) =>
  request('admin/dashboard?page=' + page, { signal })
export const getReportCsv = () =>
  request('admin/dashboard/csv', { asBlob: true })

export const fetchKey = () => request('users/me/api-key')
export const setupKey = (action, key) =>
  request('users/me/api-key', { body: { action, key } })

export const updatePlan = (plan) => request('subscriptions', { body: { plan } })
