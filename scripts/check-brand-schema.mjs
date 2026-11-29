import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {seoPages} from '../src/lib/seoContent.js'
import {homepageSeo} from '../src/lib/homeSeo.js'
import {brandLandingSchema,selectFeaturedCreators} from '../src/lib/brandSchema.js'
const html=await fs.readFile('dist/for-brands/index.html','utf8')
const raw=html.match(/<script id="seo-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/)
assert.ok(raw,'Brand landing JSON-LD missing')
const graph=JSON.parse(raw[1])['@graph']
for(const type of ['Organization','WebSite','WebPage','Service','BreadcrumbList'])assert.equal(graph.filter(n=>n['@type']===type).length,1,type+' unique node')
const get=type=>graph.find(n=>n['@type']===type)
const ids=new Set(graph.map(n=>n['@id']).filter(Boolean))
assert.equal(ids.size,graph.filter(n=>n['@id']).length,'Duplicate node IDs')
const service=get('Service'),page=get('WebPage'),crumb=get('BreadcrumbList')
assert.equal(page.mainEntity['@id'],service['@id'])
assert.equal(service.provider['@id'],get('Organization')['@id'])
assert.equal(service.mainEntityOfPage['@id'],page['@id'])
assert.equal(page.breadcrumb['@id'],crumb['@id'])
assert.equal(page.headline,seoPages['/for-brands'].heading)
assert.deepEqual(crumb.itemListElement.map(n=>n.position),[1,2])
assert.equal(crumb.itemListElement[1].item,page.url)
assert.deepEqual(service.areaServed.map(n=>n.name||n),['السعودية','الإمارات العربية المتحدة','مصر','العالم العربي'])
const cards=[...html.matchAll(/<article class="seo-featured-static-card"><h3><a href="([^"]+)">/g)].map(m=>m[1])
const list=get('ItemList')
assert.ok(cards.length<=3)
assert.equal(Boolean(list),Boolean(cards.length))
if(list){
 assert.equal(page.mentions['@id'],list['@id'])
 assert.deepEqual(list.itemListElement.map(n=>new URL(n.item.url).pathname),cards)
 assert.deepEqual(list.itemListElement.map(n=>n.position),cards.map((_,i)=>i+1))
 for(const href of cards)await fs.access('dist'+href+'index.html')
}
assert.ok(!('offers' in service)&&!('aggregateRating' in service),'No invented prices or ratings')
assert.equal(graph.filter(n=>n['@type']==='FAQPage').length,0,'No deprecated FAQ rich-result markup')
// Synthetic records are test-only; never emitted into public HTML.
const record=(slug,approved=true,role='creator',date='2026-01-01')=>({user_id:slug,approved,created_at:date,profile:{slug,role,display_name:'Test '+slug}})
const sample=[record('older'),record('latest',true,'creator','2026-02-01'),record('private',false),record('company',true,'company'),record('bad/slug'),record('latest'),record('third'),record('fourth')]
assert.deepEqual(selectFeaturedCreators(sample).map(n=>n.profile.slug),['latest','fourth','older'])
assert.equal(brandLandingSchema(seoPages['/for-brands'],[]).some(n=>n['@type']==='ItemList'),false)
console.log('PASS: brand WebPage, Service, BreadcrumbList and matching approved creator ItemList')

for(const [file,share] of [['dist/index.html',homepageSeo.shareImage],['dist/for-brands/index.html',seoPages['/for-brands'].shareImage]]){
 const source=await fs.readFile(file,'utf8')
 assert.ok(source.includes('<meta property="og:image" content="'+share.url+'" />'),file+' OG image')
 assert.ok(source.includes('<meta name="twitter:image" content="'+share.url+'" />'),file+' Twitter image')
 assert.ok(source.includes('<meta name="twitter:card" content="summary_large_image" />'),file+' large image card')
 assert.ok(source.includes('<meta property="og:image:alt" content="'+share.alt+'" />'),file+' image alt')
 const jpeg=await fs.readFile('dist'+new URL(share.url).pathname)
 assert.ok(jpeg.length>1000&&jpeg.subarray(0,3).equals(Buffer.from([255,216,255])),file+' valid JPEG')
}
assert.notEqual(homepageSeo.shareImage.url,seoPages['/for-brands'].shareImage.url)
assert.notEqual(seoPages['/for-brands'].shareImage.url,seoPages['/for-creators'].shareImage.url)
assert.notEqual(homepageSeo.shareImage.url,seoPages['/for-creators'].shareImage.url)
console.log('PASS: homepage and brand social preview metadata, separate published JPEG files')
