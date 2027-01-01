import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { inBrowser } from '../scripts/browser.mjs'
import { chapters, variants } from '../src/rules.ts'

// Vite copies everything from public/. Stop unexpected files before uploading dist/.
const allowed = ['index.html', 'domino.svg', 'lok.webp', 'regelbok.pdf', 'licenser.txt']
const paths = await readdir('dist', { recursive: true, withFileTypes: true })
for (const item of paths) {
  const parent = item.parentPath.replaceAll('\\', '/')
  const relative = [parent, item.name].join('/').replace(/^dist\//, '')
  if (relative === 'assets' && item.isDirectory()) continue
  const bundle = /^assets\/(index-[\w-]+\.(js|css)|(inter|fraunces)-latin-[\w-]+\.woff2)$/
  assert.ok(item.isFile() && (allowed.includes(relative) || bundle.test(relative)), 'Oväntad fil i dist: '+relative)
}

const routes = new Map([
  ['', 'Mexican Train'], ['protokoll', 'Poängprotokoll'], ['raknare', 'Poängräknare'],
  ['forberedelser', 'Spelförberedelser'], ['omgangar', 'Omgångsräknare'],
  ['snabbguide', 'Snabbguide'], ['varianter', 'Spelvarianter'],
  ['regelbok', 'Regelbok'], ['regelbok/hela', 'Regelbok'],
  ...chapters.map((c,i) => ['regelbok/'+(i+1), (i+1)+'. '+c.title]),
  ...variants.map(v => ['varianter/'+v.id, v.title]),
])

await inBrowser(async (browser, url) => {
  assert.equal(new URL(url).pathname, '/mexican-train/')
  const page = await browser.newPage({ viewport: {width: 375, height: 812}, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', req => {
    // Chrome can cancel a duplicate favicon fetch when the fragment changes.
    // The logo is decoded on each page and its SVG is checked byte for byte below.
    if (req.url() === url+'domino.svg' && req.failure()?.errorText === 'net::ERR_ABORTED') return
    errors.push(req.url()+' '+req.failure()?.errorText)
  })
  page.on('response', r => {
    if (r.status() >= 400 || !r.url().startsWith(url)) errors.push(r.url())
  })
  // No fallback rewrite should be needed on the static Pages host.
  assert.equal((await page.request.get(url+'saknas')).status(), 404)
  assert.equal((await page.goto(url)).status(), 200)
  await page.waitForSelector('main .hero')
  assert.match(await page.locator('footer').innerText(), /inofficiellt och oberoende/)
  for (const [path, title] of routes) {
    await page.goto('about:blank')
    const direct = await page.goto(url+'#/'+path)
    assert.equal(direct.status(), 200)
    const selector = /^regelbok\/\d+$/.test(path) ? 'main article h2' : 'main h1'
    assert.equal(await page.locator(selector).textContent(), title, path)
    const response = await page.reload()
    assert.ok(response.ok(), path)
    assert.equal(await page.locator(selector).textContent(), title, path)
    if (path === 'regelbok/hela') assert.equal(await page.locator('main article').count(), chapters.length)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map(img => img.decode()))
    })
    assert.equal(await page.locator('.brand img').evaluate(img=>img.currentSrc),url+'domino.svg')
    if (path === 'regelbok') {
      assert.equal(await page.locator('a[download]').evaluate(a => a.href), url+'regelbok.pdf')
    }
  }
  for (const file of allowed) {
    const response = await page.request.get(url+file)
    assert.equal(response.status(), 200)
    assert.deepEqual(await response.body(), await readFile('dist/'+file))
  }
  assert.deepEqual(errors, [])
  console.log('✓ '+routes.size+' vyer efter omladdning under /mexican-train/ samt resurser och PDF')
}, { pages: true })
