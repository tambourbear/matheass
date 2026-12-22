/** Draws the app icons into public/. Run with: node scripts/icons.ts */
import { webkit } from '@playwright/test'

const ICONS = { 'apple-touch-icon.png': 180, 'icon-192.png': 192, 'icon-512.png': 512 }
const SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
    <rect width="100" height="100" fill="#8fd0f5"/>
    <path d="M50 14c18 0 31 26 31 43a31 29 0 0 1-62 0c0-17 13-43 31-43Z" fill="#fff4d6" stroke="#23395b" stroke-width="3"/>
    <path d="M36 57h28M50 43v28" stroke="#f28c28" stroke-width="8" stroke-linecap="round"/>
  </svg>`

const browser = await webkit.launch()
for (const [name, size] of Object.entries(ICONS)) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<style>body{margin:0;height:100vh}svg{display:block}</style>${SVG}`)
  await page.screenshot({ path: `public/${name}` })
  await page.close()
}
await browser.close()
