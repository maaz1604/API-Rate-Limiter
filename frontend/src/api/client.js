// Vite's development proxy does not run on a static host.
const defaultBase =
  window.location.hostname === 'rateflow-h84o.onrender.com'
    ? 'https://api-rate-limiter-tw8i.onrender.com/api'
    : '/api'
const apiBase = (import.meta.env.VITE_API_BASE_URL || defaultBase).replace(
  /\/+$/,
  '',
)

export async function request(
  path,
  { body, apiKey, asBlob = false, signal } = {},
) {
  const headers = {}
  if (apiKey) headers['x-api-key'] = apiKey
  else if (sessionStorage.token)
    headers.Authorization = 'Bearer ' + sessionStorage.token
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch(apiBase + '/' + path, {
    headers,
    signal,
    method: body ? 'POST' : 'GET',
    body: JSON.stringify(body),
  })
  if (response.ok && asBlob) return response.blob()
  const data = await response.json().catch(() => null)
  if (!response.ok)
    throw new Error(
      response.status >= 500
        ? 'API unavailable. Try again shortly.'
        : data?.message || response.statusText,
    )
  if (!data || typeof data !== 'object')
    throw new Error(
      'Invalid API response. Check the API connection and try again.',
    )
  return data
}
