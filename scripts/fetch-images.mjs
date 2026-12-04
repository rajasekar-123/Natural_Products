// Downloads curated, freely licensed photos from Wikimedia Commons into public/products,
// writes scripts/product-images.json (slug -> local paths) and public/products/CREDITS.md.
// Run: node scripts/fetch-images.mjs      (prototype imagery — replace with client photography before launch)
import { mkdirSync, writeFileSync } from 'node:fs'
const UA = 'PrototypeImageFetcher/1.0'
const OUT = new URL('../public/products/', import.meta.url); mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const PICK = {
  'pumpkin-seeds': ['Pumpkin Seeds macro 1.jpg', 'Pumpkin seed. img 029.jpg'],
  'chia-seeds': ['Mexican chia seeds (2).jpg', 'Mexican chia seeds (1).jpg', 'Chiasamen 01 (fcm).jpg'],
  'sunflower-seeds': ['Gfp-sunflower-seeds.jpg', 'Roasted Sunflower Seeds.jpg'],
  'flax-seeds': ['Brown flaxseed on spoon.jpg', 'Linum usitatissimum (linseed) in jar.jpg'],
  'white-sesame-seeds': ['Sesam Seed White.JPG', 'White Sesame Seeds.jpg'],
  'black-sesame-seeds': ['Sesame seed black.JPG', 'Black sesame (1).jpg', 'Black sesame.jpg'],
  'watermelon-seeds': ['Roasted watermelon seeds 1.jpg', 'Roasted watermelon seeds 2.jpg'],
  almonds: ['Almond Nuts.jpg', 'Almendras-rafax.JPG'],
  'cashew-nuts': ['Roasted peeled cashews.jpg', 'Cashews 1314.jpg', 'Bowl of Cashews and Almonds (48140118636).jpg'],
  pistachios: ['A handful of pistachio nuts.jpg', 'Fried pistachio nuts.jpg'],
  walnuts: ['Akhrot.JPG', '3 walnuts.jpg', 'Cevizler - Wallnuts.jpg'],
  'mixed-nuts': ['Mixed nuts bowl.jpg', 'Mixed nuts small white1.jpg', 'Walnuts pistachios cashew almonds.jpg'],
  'black-raisins': ['2023 Rodzynki (1).jpg', '2023 Rodzynki (2).jpg'],
  dates: ['Various-dried-dates-kurma.jpg', 'Dried dates - 1.jpg'],
  'dried-figs': ['Fig (Dried).jpg', 'Dried Figs (1).jpg'],
  'moringa-powder': ['Moringa oleifera powder.jpg', 'Moringa leaves powder.jpg'],
  'amla-powder': ['Amla.jpg', 'Nellikai.jpg'],
  'curry-leaf-powder': ['Murraya koenigii leaves - curry leaves.jpg', 'Curry leaves photography by Argha Mallick.jpg'],
  'tulsi-powder': ['Holy Basil (Ocimum tenuiflorum) 1.jpg', '(Ocimum tenuiflorum) Tulasi foliage 01.jpg'],
  'palm-jaggery': ['Karuppatty jaggery.jpg', 'Jaggery.JPG', 'Jiggery, shaped.JPG'],
  'roasted-makhana': ['Phool Makhana.JPG', 'Makhana as Snack from India.jpg', 'Roasted and spiced Foxnuts (Phool Makhana).jpg'],
  'seed-nut-trail-mix': ['Studentenfutter 01.JPG', 'Trail Mix.JPG'],
  'nuts-trial-combo': ['Mixed nuts small wood1.jpg', 'Almond Nuts.jpg'],
  'festive-gift-hamper': ['Walnuts pistachios cashew almonds.jpg', 'Various-dried-dates-kurma.jpg', '2023 Rodzynki (1).jpg'],
}
async function json(u) { for (let a = 0; a < 6; a++) { const t = await (await fetch(u, { headers: { 'User-Agent': UA } })).text(); try { return JSON.parse(t) } catch { await sleep(4000 * (a + 1)) } } throw new Error('API failed') }
async function info(titles) {
  const u = new URL('https://commons.wikimedia.org/w/api.php')
  Object.entries({ action: 'query', titles: titles.map((t) => 'File:' + t).join('|'), prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: 900, format: 'json' }).forEach(([k, v]) => u.searchParams.set(k, v))
  const j = await json(u); const strip = (s) => (s ?? '').replace(/<[^>]+>/g, '').trim(); const res = {}
  Object.values(j.query.pages).forEach((p) => { const i = p.imageinfo?.[0]; if (i) res[p.title.replace('File:', '')] = { url: i.thumburl, lic: strip(i.extmetadata.LicenseShortName?.value), author: strip(i.extmetadata.Artist?.value).slice(0, 80), page: i.descriptionurl } })
  return res
}
async function dl(url, file) { for (let a = 0; a < 6; a++) { const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (r.ok) { writeFileSync(new URL(file, OUT), Buffer.from(await r.arrayBuffer())); return true } await sleep(3000 * (a + 1)) } return false }
const all = [...new Set(Object.values(PICK).flat())]; const meta = {}
for (let i = 0; i < all.length; i += 20) { Object.assign(meta, await info(all.slice(i, i + 20))); await sleep(1500) }
const map = {}; const credits = []; const fileOf = {}
for (const [slug, titles] of Object.entries(PICK)) {
  map[slug] = []
  for (const [n, t] of titles.entries()) {
    const m = meta[t]; if (!m) { console.log('MISSING', t); continue }
    const file = fileOf[t] ?? `${slug}-${n + 1}.jpg`
    if (!fileOf[t]) { if (!(await dl(m.url, file))) { console.log('DL FAIL', t); continue } fileOf[t] = file; credits.push({ file, title: t, ...m }); await sleep(900) }
    map[slug].push(`/products/${file}`)
  }
  console.log(slug, map[slug].length)
}
map['5-seeds-combo'] = ['pumpkin-seeds', 'chia-seeds', 'sunflower-seeds', 'flax-seeds', 'white-sesame-seeds'].map((s) => map[s][0])
writeFileSync(new URL('product-images.json', import.meta.url), JSON.stringify(map, null, 2))
writeFileSync(new URL('CREDITS.md', OUT), "# Photo credits (Wikimedia Commons)\n\nPrototype imagery only. Replace with the client's own photography before launch.\n\n" + credits.map((c) => `- ${c.file} — ${c.title} — ${c.author || 'unknown'} — ${c.lic} — ${c.page}`).join('\n') + '\n')
console.log('done', credits.length)
