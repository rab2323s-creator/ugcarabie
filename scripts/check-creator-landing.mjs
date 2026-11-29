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
