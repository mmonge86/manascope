// Captures docs/screenshot.png with the Commander sample deck loaded.
// Usage: npm run dev (in another terminal), then npm run screenshot [url]
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://localhost:5173'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })

await page.goto(url)
await page.getByRole('button', { name: 'Commander', exact: true }).click()
await page.getByRole('button', { name: 'Analyze deck' }).click()
await page.locator('.recharts-wrapper').first().waitFor()
// Card images are lazy-loaded: bring the stacks into view so they load, then wait for them.
await page.locator('.deck-card').last().scrollIntoViewIfNeeded()
await page.waitForLoadState('networkidle')
await page.waitForFunction(() => [...document.querySelectorAll('.deck-card img')].every((img) => img.complete))
await page.evaluate(() => window.scrollTo(0, 0))
// Let chart animations finish.
await page.waitForTimeout(1500)

await page.screenshot({ path: 'docs/screenshot.png', fullPage: true })
await browser.close()
console.log('Saved docs/screenshot.png')
