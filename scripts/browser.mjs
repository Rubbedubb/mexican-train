import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { createServer, preview } from 'vite'

export async function inBrowser(task, { pages = process.env.TEST_DIST === 'pages' } = {}) {
  const options = { host: '127.0.0.1', port: 5291 }
  const built = pages || process.env.TEST_DIST
  const server = built
    ? await preview({ preview: options, appType: 'mpa', mode: pages ? 'pages' : 'production' })
    : await createServer({ server: { ...options, hmr: false } })
  let browser
  try {
    if (!built) await server.listen()
    browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : {channel: 'chrome'})
    await task(browser,server.resolvedUrls.local[0])
  } finally {
    await browser?.close()
    await server.close()
  }
}
