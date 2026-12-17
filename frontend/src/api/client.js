export async function request(
  path,
  { body, apiKey, asBlob = false, signal } = {},
) {
  const headers = {}
  if (apiKey) headers['x-api-key'] = apiKey
  else if (sessionStorage.token)
    headers.Authorization = 'Bearer ' + sessionStorage.token
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch('/api/' + path, {
    headers,
    signal,
    method: body ? 'POST' : 'GET',
    body: JSON.stringify(body),
  })
  if (response.ok && asBlob) return response.blob()
  const data = await response.json().catch(() => ({}))
  if (!response.ok)
    throw new Error(
      response.status >= 500
        ? 'API unavailable. Try again shortly.'
        : data.message || response.statusText,
    )
  return data
}
