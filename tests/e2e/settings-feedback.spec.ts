import { expect, test } from '@playwright/test'

test('settings feedback works from the desktop sidebar and mobile selector', async ({ context, page }) => {
  const user = { id: 65, username: '反馈页测试用户', role: 'USER', status: 'ACTIVE' }
  const token = `header.${Buffer.from(JSON.stringify({
    sub: String(user.id),
    exp: Math.floor(Date.now() / 1000) + 3600
  })).toString('base64url')}.signature`
  const email = 'luckzll.dev@gmail.com'

  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(({ token, user }) => {
    localStorage.setItem('lyle-token', token)
    localStorage.setItem('lyle-user', JSON.stringify(user))
  }, { token, user })
  await page.route(/^https?:\/\/[^/]+\/api\//, route => route.fulfill({
    json: new URL(route.request().url()).pathname === '/api/users/me' ? user : {}
  }))

  await page.goto('/settings')
  const feedbackNav = page.getByRole('navigation', { name: '设置导航' }).getByRole('link', { name: '帮助与反馈' })
  await expect(feedbackNav).toBeVisible()
  await feedbackNav.click()
  await expect(page).toHaveURL(/\/settings\/feedback$/)
  await expect(feedbackNav).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('heading', { name: '帮助与反馈' })).toBeVisible()
  await expect(page.getByText(email, { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: '发送邮件' })).toHaveAttribute('href', `mailto:${email}`)

  await page.getByRole('button', { name: '复制邮箱' }).click()
  await expect(page.getByRole('status').filter({ hasText: '邮箱已复制' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(email)

  await page.setViewportSize({ width: 390, height: 844 })
  const category = page.getByRole('combobox', { name: '设置分类' })
  await expect(category).toHaveValue('/settings/feedback')
  await category.selectOption('/settings')
  await expect(page).toHaveURL(/\/settings$/)
  await category.selectOption('/settings/feedback')
  await expect(page.getByRole('heading', { name: '帮助与反馈' })).toBeVisible()
  await expect(page.getByRole('button', { name: '复制邮箱' })).toBeInViewport()
  await expect(page.getByRole('link', { name: '发送邮件' })).toBeInViewport()
})
