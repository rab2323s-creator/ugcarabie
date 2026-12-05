import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {homepageSeo} from '../src/lib/homeSeo.js'
import {creatorMarkup,campaignMarkup} from '../src/lib/homeCards.js'
import {toolsCatalog,toolPath} from '../src/lib/toolsCatalog.js'
import {blogArticles,blogPath} from '../src/lib/blogContent.js'
const html=await fs.readFile('dist/index.html','utf8')
const source=await fs.readFile('home/index.html','utf8')
assert(source.includes('<main id="main">')&&source.includes('<h1>'+homepageSeo.heading+'</h1>'))
assert(html.includes('data-static-home="true"'))
assert(!html.includes('id="root"')&&!html.includes('seo-prerender')&&!/<!-- HOME_/.test(html))
assert.equal((html.match(/<h1\b/g)||[]).length,1)
for(const name of ['site-header','hero-layout','home-search','category-grid','creator-grid','campaign-grid','steps-grid','seo-home-cards','ugc-tools-home','blog-post-grid','cta-box','footer-grid'])assert(html.includes(name),'Missing '+name)
for(const a of blogArticles)assert(html.includes('href="'+blogPath(a)+'/"'))
for(const t of toolsCatalog)assert(html.includes('href="'+toolPath(t)+'"'),'Missing tool link '+toolPath(t))
assert.equal((html.match(/class="tool-card"/g)||[]).length,toolsCatalog.length)
assert.equal((html.match(/class="blog-post-card"/g)||[]).length,blogArticles.length)
assert(html.includes('id="home-search"')&&html.includes('method="get" action="/creators/"')&&html.includes('name="q" form="home-search"'))
assert(html.includes('type="submit" form="home-search"'))
assert.equal((html.match(/rel="canonical"/g)||[]).length,1)
assert(html.includes('href="https://ugcarabie.com/"'))
assert(html.includes('name="robots" content="index,follow,max-image-preview:large"'))
assert.equal(await fs.access('dist/home/index.html').then(()=>true,()=>false),false)
const entry=html.match(/<script\b[^>]*type="module"[^>]*src="([^"]+)"/)?.[1]
assert(entry&&/\/assets\/home-/.test(entry),'Independent browser entry not found: '+entry)
await fs.access('dist'+entry)
const sample={approved:true,user_id:'id',created_at:'2026-01-01',profile:{role:'creator',slug:'public-test',display_name:'<script>test</script>',avatar_url:'javascript:alert(1)'},headline:'"><img src=x>',niches:['x']}
const rendered=creatorMarkup([sample])
assert(rendered.includes('/creator/public-test/')&&!rendered.includes('<script>')&&!rendered.includes('javascript:'))
assert(!creatorMarkup([{...sample,approved:false}]).includes('/creator/public-test/'))
assert(!creatorMarkup([{...sample,profile:{...sample.profile,role:'company'}}]).includes('/creator/public-test/'))
assert(!campaignMarkup([{status:'draft',id:'8b940fea-3b4e-4e8d-a5a2-898787191903',title:'private'}]).includes('private'))
console.log('PASS: independent homepage HTML, SEO, catalog links, asset entry, public-only cards and escaping')
