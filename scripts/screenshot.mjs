// Captures docs/screenshot.png with the sample deck loaded.
// Usage: npm run dev (in another terminal), then npm run screenshot [url]
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://localhost:5173'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })

await page.goto(url)
await page.getByRole('button', { name: 'Mazo de ejemplo' }).click()
await page.getByRole('button', { name: 'Analizar' }).click()
await page.locator('.recharts-wrapper').first().waitFor()
await page.waitForLoadState('networkidle')
// Let chart animations finish.
await page.waitForTimeout(1500)

await page.screenshot({ path: 'docs/screenshot.png', fullPage: true })
await browser.close()
console.log('Saved docs/screenshot.png')
