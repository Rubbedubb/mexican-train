import { inBrowser } from './browser.mjs'
import { writeFile } from 'node:fs/promises'

await inBrowser(async (browser, url) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.emulateMedia({media:'print'})
  await page.goto(url + '#/regelbok/hela')
  await page.waitForSelector('.print-book')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map(img => img.decode()))
    document.title = 'Mexican Train – Family Edition · Regelbok 1.0'
  })
  const pdf = await page.pdf({preferCSSPageSize: true, printBackground: true, outline: true})
  const expected = await page.locator('.print-book>section').count()
  const actual = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
  if (actual !== expected) {
    await writeFile('regelbok-utkast.pdf', pdf)
    throw Error('Kontrollera sidbrytningarna i regelbok-utkast.pdf ('+actual+' sidor i stället för '+expected+').')
  }
  await writeFile('public/regelbok.pdf', pdf)
  console.log('Sparade public/regelbok.pdf (' + actual + ' A4-sidor)')
})
