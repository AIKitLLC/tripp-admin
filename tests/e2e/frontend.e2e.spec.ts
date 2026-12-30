import { test, expect } from '@playwright/test'

test('the public homepage presents the Tripp reading form', async ({ page }) => {
  await page.goto('http://localhost:3000')

  await expect(page).toHaveTitle('Tripp Tarot & Chat Service')
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
  const main = page.getByRole('main')
  await expect(main).toHaveCount(1)
  await expect(
    main.getByRole('heading', { level: 1, name: /Tripp Tarot & Chat Service/ }),
  ).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Tạo trải bài Tarot mới' })).toBeVisible()
})
