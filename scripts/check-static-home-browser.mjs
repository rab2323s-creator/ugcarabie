import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import {homepageSeo} from '../src/lib/homeSeo.js'

const base='http://127.0.0.1:4175/'
// Serve the actual generated documents, like GitHub Pages (no SPA fallback or preview redirects).
const root=resolve('dist')
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.json':'application/json'}
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,base).pathname)
  const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''))
  if(!file.startsWith(root+sep)){res.writeHead(403);res.end();return}
  const body=await readFile(file)
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(body)
 }catch{res.writeHead(404);res.end('Not found')}
})
// The site uses smooth scrolling. At mobile heights a button can move between
// Playwright's actionability check and the pointer event. Center the real
// submit control with instant scrolling, then perform a normal pointer click.
async function submitSearch(page,target,query){
 const button=page.locator('.home-search button[type="submit"]')
 await button.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}))
 await button.click({trial:true})
 const hit=await button.evaluate(el=>{
  const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
  return {hit:!!at&&el.contains(at),at:at?.outerHTML.slice(0,200),rect:[r.x,r.y,r.width,r.height]}
 })
 assert(hit.hit,'Search submit obstructed: '+JSON.stringify(hit))
 const [request]=await Promise.all([
  page.waitForRequest(req=>req.isNavigationRequest()&&new URL(req.url()).pathname===target,{timeout:15000}),
  button.click()
 ])
 assert.equal(new URL(request.url()).searchParams.get('q'),query)
 await page.waitForURL(u=>u.pathname===target&&u.searchParams.get('q')===query)
}
let browser
try{
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(4175,'127.0.0.1',ok)})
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
  assert.equal(await plain.locator('.home-search').getAttribute('action'),'/creators/')
  await submitSearch(plain,'/creators/','UGC')
  assert.equal(await plain.locator('#root').count(),1)
  console.log('PASS: native creator search without JS',viewport.width,plain.url())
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
  assert.equal(await page.locator('.home-search').getAttribute('action'),'/campaigns/')
  await submitSearch(page,'/campaigns/','تقنية')
  await page.locator('#root .site-header .brand').waitFor()
  console.log('PASS: campaign search',viewport.width,page.url())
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
 await new Promise(ok=>server.close(ok))
}
