import fs from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
import {homepageSeo} from '../src/lib/homeSeo.js'
import {creatorMarkup,campaignMarkup,escapeHtml as esc} from '../src/lib/homeCards.js'
import {toolsCatalog,toolPath,toolAudience} from '../src/lib/toolsCatalog.js'
import {blogArticles,blogCategory,blogPath} from '../src/lib/blogContent.js'
import {icon} from './home-icons.mjs'

function toolCard(t){
 const url=toolPath(t)
 return '<article class="tool-card"><a class="tool-card-art" href="'+esc(url)+'" aria-label="'+esc(t.title)+'"><img src="/tools/assets/'+esc(t.visual)+'.svg" width="640" height="360" alt="" loading="lazy" decoding="async"></a>'+
 '<div class="tool-card-body"><div class="tool-card-meta"><span class="tool-card-category '+esc(t.audience)+'">'+esc(toolAudience(t))+'</span><span>'+esc(t.format)+'</span></div><h3><a href="'+esc(url)+'">'+esc(t.title)+'</a></h3><p>'+esc(t.description)+'</p>'+
 '<div class="tool-card-stats">'+t.stats.map(s=>'<span>'+esc(s)+'</span>').join('')+'</div><div class="tool-card-links"><a class="btn" href="'+esc(url)+'">'+(t.download?'تفاصيل وتحميل الخطة':'افتح صفحة الأداة')+' '+icon('ArrowLeft',16)+'</a><a class="tool-card-guide" href="'+esc(t.article)+'">الدليل التطبيقي المرتبط</a></div></div></article>'
}
function articleCard(a){
 const url=blogPath(a)+'/',date=new Intl.DateTimeFormat('ar',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(a.published+'T12:00:00Z'))
 return '<article class="blog-post-card"><a href="'+esc(url)+'" class="blog-post-image-link" aria-label="اقرأ '+esc(a.title)+'"><div class="blog-image blog-image-'+esc(a.category)+'"><img src="'+esc(a.image)+'" alt="'+esc(a.imageAlt)+'" loading="lazy" decoding="async"></div></a>'+
 '<div class="blog-post-card-content"><div class="blog-card-top"><span class="blog-category-label category-'+esc(a.category)+'">'+esc(blogCategory(a.category)?.title)+'</span><span>'+icon('Clock3',13)+' '+esc(a.readMinutes)+' دقائق قراءة</span></div><h2><a href="'+esc(url)+'">'+esc(a.title)+'</a></h2><p>'+esc(a.excerpt)+'</p>'+
 '<div class="blog-card-bottom"><time datetime="'+esc(a.published)+'">'+esc(date)+'</time><a href="'+esc(url)+'">اقرأ المقال ←</a></div></div></article>'
}
// The editable home/index.html is the page, not a React-rendered shell.
// Only the four catalog slots and copyright year are populated during publication.
export async function publishStaticHome({creators,campaigns}){
 const dist=path.resolve('dist'),temporary=path.join(dist,'home')
 let html=await fs.readFile(path.join(temporary,'index.html'),'utf8')
 for(const [name,markup] of Object.entries({HOME_CREATORS:creatorMarkup(creators),HOME_CAMPAIGNS:campaignMarkup(campaigns),HOME_TOOLS:toolsCatalog.map(toolCard).join('\n'),HOME_ARTICLES:blogArticles.map(articleCard).join('\n')})){
  const marker='<!-- '+name+' -->'
  assert.equal(html.split(marker).length,2,'Expected one '+name+' marker')
  html=html.replace(marker,()=>markup)
 }
 html=html.replace(/© \d{4} UGC Arabie/,'© '+new Date().getUTCFullYear()+' UGC Arabie')
 assert(html.includes('<title>'+esc(homepageSeo.title)+'</title>'),'Homepage title changed: update homeSeo intentionally if editing SEO')
 assert(html.includes('name="description" content="'+esc(homepageSeo.description)+'"'),'Homepage description changed')
 assert(html.includes('<h1>'+esc(homepageSeo.heading)+'</h1>'),'Homepage heading changed')
 assert(html.includes('rel="canonical" href="https://ugcarabie.com/"'),'Homepage canonical missing')
 assert(!html.includes('id="root"'),'The SPA must not mount on the homepage')
 await fs.writeFile(path.join(dist,'index.html'),html)
 // Do not publish a second, competing /home/ URL.
 await fs.rm(temporary,{recursive:true,force:true})
 console.log('Standalone homepage published: full HTML, public creator/campaign cards, '+toolsCatalog.length+' tools and '+blogArticles.length+' articles')
}
