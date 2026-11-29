import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {seoPages} from '../src/lib/seoContent.js'
import {selectFeaturedCampaigns} from '../src/lib/featuredCampaigns.js'
import {managedCampaigns} from '../src/lib/managedCampaigns.js'
const entry=seoPages['/for-creators']
const html=await fs.readFile('dist/for-creators/index.html','utf8')
assert.ok(html.includes('<h1>'+entry.heading+'</h1>'))
assert.ok(html.includes('<title>'+entry.title+'</title>'))
assert.ok(html.includes(entry.description))
assert.ok(html.includes('كيف تبدأ العمل في UGC من المنزل بدون متابعين؟'))
assert.ok(html.includes('أمثلة حسابية للإيراد الشهري قبل المصاريف'))
const table=entry.sections.find(s=>s.table).table
for(const row of table.rows){const nums=row.map(v=>Number(v.replace(/[^\d]/g,'')));assert.equal(nums[0]*nums[1],nums[2])}
const links=[...html.matchAll(/<article class="seo-featured-campaign-static"><h3><a href="([^"]+)">/g)].map(m=>m[1])
assert.ok(links.length<=6)
assert.equal(new Set(links).size,links.length)
for(const c of managedCampaigns.filter(c=>c.status==='published').slice(0,6))assert.ok(links.includes('/campaigns/'+c.id+'/'))
for(const href of links)await fs.access('dist'+href+'index.html')
const selected=selectFeaturedCampaigns([{id:'draft-test',status:'draft',title:'draft'},{id:'public-test',status:'published',title:'public'}])
assert.ok(!selected.some(c=>c.id==='draft-test'))
console.log('PASS: creator landing metadata, published campaigns and income arithmetic')

const schema=JSON.parse(html.match(/<script id="seo-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
const node=t=>schema.find(n=>n['@type']===t)
for(const t of ['Organization','WebSite','CollectionPage','BreadcrumbList'])assert.equal(schema.filter(n=>n['@type']===t).length,1,t)
assert.equal(node('CollectionPage').breadcrumb['@id'],node('BreadcrumbList')['@id'])
assert.deepEqual(node('BreadcrumbList').itemListElement.map(n=>n.position),[1,2])
assert.equal(node('BreadcrumbList').itemListElement[1].item,'https://ugcarabie.com/for-creators/')
assert.equal(Boolean(node('ItemList')),Boolean(links.length))
if(links.length){
 assert.equal(node('CollectionPage').mainEntity['@id'],node('ItemList')['@id'])
 assert.deepEqual(node('ItemList').itemListElement.map(n=>new URL(n.item.url).pathname),links)
 assert.deepEqual(node('ItemList').itemListElement.map(n=>n.position),links.map((_,i)=>i+1))
}
assert.ok(!node('JobPosting'),'Independent campaigns are not employment listings')
const regional=entry.sections.find(s=>s.title==='فرص عمل UGC في السعودية والإمارات ومصر')
assert.equal(regional.items.length,3)
for(const country of ['السعودية','الإمارات','مصر']){
 assert.ok(html.includes('<h3>فرص عمل UGC في '+country+'</h3>'))
 assert.ok(html.includes('href="/campaigns/?country='+encodeURIComponent(country)+'"'))
}
assert.equal(entry.faq.length,10)
for(const q of entry.faq)assert.ok(html.includes('<h3>'+q.question+'</h3>'))
console.log('PASS: creator geography, FAQs, breadcrumb and campaign list schema')

const share=entry.shareImage
assert.ok(share.url.startsWith('https://ugcarabie.com/images/og/'))
assert.ok(html.includes('<meta property="og:image" content="'+share.url+'" />'))
assert.ok(html.includes('<meta name="twitter:image" content="'+share.url+'" />'))
assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image" />'))
assert.ok(html.includes('<meta property="og:image:alt" content="'+share.alt+'" />'))
const jpeg=await fs.readFile('dist'+new URL(share.url).pathname)
assert.ok(jpeg.length>1000&&jpeg.subarray(0,3).equals(Buffer.from([255,216,255])),'Share image must be a real JPEG')
console.log('PASS: creator Open Graph and Twitter image, published JPEG')
