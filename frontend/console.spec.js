import { test, expect } from '@playwright/test'

test.use({ channel: 'chrome' })

for (const width of [390, 1360])
  test('console ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 })
    let count = 0
    let plan = 'basic'
    const plans = { basic: 100, pro: 1000, premium: 10000 }

    await page.route(
      (url) => url.pathname.startsWith('/api/'),
      (route) => {
        const path = new URL(route.request().url()).pathname
        if (path.endsWith('/subscriptions')) {
          expect(route.request().method()).toBe('POST')
          plan = route.request().postDataJSON().plan
          return route.fulfill({ json: { plan, limit: plans[plan] } })
        }
        const json = path.endsWith('usage')
          ? {
              count,
              limit: plans[plan],
              plan,
              plans,
              hasKey: true,
            }
          : path.endsWith('data')
            ? { message: ++count && 'Access granted' }
            : {
                user: { email: 'test@example.com' },
                token: 'test',
                apiKey: path.endsWith('/api-key') ? 'sample-key' : undefined,
              }
        return route.fulfill({ json })
      },
    )

    await page.goto('http://localhost:5173')

    const click = (name) =>
      page.getByRole('button', { name, exact: true }).click()

    if (width === 390) {
      await click('Create account')
      await page.locator('[name=name]').fill('Test')
    }

    await page.locator('[name=email]').fill('test@example.com')
    await page.locator('[name=password]').fill('testpassword')

    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)

    await page.locator('form>button').click()

    await click('Profile')
    await expect(page.getByText('sample-key')).toHaveCount(0)
    await click('Show key')
    await expect(page.getByText('sample-key')).toBeVisible()
    await click('Hide key')
    await expect(page.getByText('sample-key')).toHaveCount(0)
    await page.reload()
    await click('Profile')
    await click('Show key')
    await expect(page.getByText('sample-key')).toBeVisible()
    await click('Overview')
    await page.locator('[name=key]').fill('sample-key')
    await click('Send request')

    await expect(page.getByText('Access granted')).toBeVisible()
    await expect(page.locator('.quota strong')).toHaveText('1')

    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)

    await click('Plans')
    await click('Upgrade to Pro')
    await click('Cancel')
    expect(plan).toBe('basic')
    await click('Upgrade to Premium')
    await click('Confirm change')
    await expect(
      page.getByText('Premium is now your active plan.'),
    ).toBeVisible()
    await click('Profile')
    await expect(page.getByText(/premium plan/)).toBeVisible()
    await click('Plans')
    await click('Downgrade to Pro')
    await click('Confirm change')
    await expect(page.getByText('Pro is now your active plan.')).toBeVisible()
    await click('Overview')
    await expect(page.locator('progress')).toHaveAttribute('max', '1000')
    await expect(page.locator('.quota strong')).toHaveText('1')
    await click('Sign out')

    await expect(page.getByText('Welcome back')).toBeVisible()
  })

test('empty or incomplete login responses keep the form usable', async ({
  page,
}) => {
  const replies = [
    { status: 200, body: '' },
    { json: { token: 'test' } },
    { json: { user: { email: 'test@example.com' } } },
  ]
  await page.route('**/api/auth/login', (route) =>
    route.fulfill(replies.shift()),
  )
  await page.goto('http://localhost:5173')
  await page.locator('[name=email]').fill('test@example.com')
  await page.locator('[name=password]').fill('testpassword')
  for (const message of [
    'Invalid API response',
    'Account details are missing',
    'Missing sign-in token',
  ]) {
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByRole('alert')).toContainText(message)
    expect(
      await page.evaluate(() => sessionStorage.getItem('token')),
    ).toBeNull()
  }
})
