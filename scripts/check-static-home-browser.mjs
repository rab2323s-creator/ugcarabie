import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {homepageSeo} from '../src/lib/homeSeo.js'

const base='http://127.0.0.1:4175/'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4175','--strictPort'],{stdio:'inherit'})
let browser
try{
 let ready=false
 for(let i=0;i<60;i++){
  try{ready=(await fetch(base)).ok}catch{}
  if(ready)break
  await new Promise(resolve=>setTimeout(resolve,250))
 }
 assert(ready,'Preview server did not start')
 browser=await chromium.launch()
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const plain=await browser.newPage({viewport,javaScriptEnabled:false})
  await plain.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort())
  assert.equal((await plain.goto(base)).status(),200)
  assert.equal(await plain.locator('h1').innerText(),homepageSeo.heading)
  assert.equal(await plain.locator('#root').count(),0)
  for(const name of ['.hero','.category-grid','.creator-grid','.campaign-grid','.steps-grid','.seo-home-cards','.ugc-tools-home','.blog-post-grid','.cta-box','.footer'])assert(await plain.locator(name).isVisible(),name+' missing without JS')
  assert(await plain.locator('a[href="/for-brands/"]').count()>0)
  assert(await plain.locator('.creator-card').count()>0)
  const plainHero=await plain.locator('.hero').innerText()
  await plain.locator('input[name="q"]').fill('UGC')
  await Promise.all([plain.waitForURL(u=>u.pathname==='/creators/'&&u.searchParams.get('q')==='UGC'),plain.locator('.home-search button[type="submit"]').click()])
  await plain.close()
  const page=await browser.newPage({viewport}),errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort())
  assert.equal((await page.goto(base)).status(),200)
  await page.waitForLoadState('load')
  assert.equal(await page.locator('.hero').innerText(),plainHero)
  assert.equal(await page.locator('h1').count(),1)
  assert.equal(await page.locator('#root').count(),0)
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://ugcarabie.com/')
  if(viewport.width===390){
   const menu=page.locator('.hamburger')
   await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true')
   assert(await page.locator('.nav-links').isVisible())
   await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false')
  }
  await page.locator('[data-search-target="campaigns"]').click()
  assert.equal(await page.locator('[data-search-target="campaigns"]').getAttribute('aria-pressed'),'true')
  await page.locator('input[name="q"]').fill('تقنية')
  await Promise.all([page.waitForURL(u=>u.pathname==='/campaigns/'&&u.searchParams.get('q')==='تقنية'),page.locator('.home-search button[type="submit"]').click()])
  // Return home from React navigation; it must open the real standalone document.
  await page.locator('.site-header .brand').click()
  await page.waitForURL(base)
  await page.waitForSelector('body[data-static-home="true"]')
  assert.equal(await page.locator('#root').count(),0)
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('PASS: homepage desktop/mobile with and without JS; search, mobile menu, SPA return navigation')
}finally{
 if(browser)await browser.close()
 server.kill()
}
