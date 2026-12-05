import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const siteUrl = process.argv[2] || 'https://ugcarabie.com/';
if (!siteUrl.startsWith('https://')) throw new Error('Expected HTTPS preview URL');
await fs.mkdir('screenshots', { recursive: true });

const browser = await chromium.launch({ headless: true });
try {
  for (const test of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    let lastError;
    let passed = false;
    for (let attempt = 1; attempt <= 6; attempt++) {
      const page = await browser.newPage({ viewport: { width: test.width, height: test.height }, deviceScaleFactor: 1 });
      const exceptions = [];
      page.on('pageerror', error => exceptions.push(error.message));
      try {
        const response = await page.goto(siteUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
        if (response?.status() !== 200) throw new Error('HTTP ' + response?.status());
        await page.locator('h1').first().waitFor({ state: 'visible', timeout: 12000 });
        const heading = await page.locator('h1').first().innerText();
        if (!heading.includes('صناع محتوى UGC عرب')) throw new Error('Unexpected heading: ' + heading);
        if (exceptions.length) throw new Error('JavaScript error: ' + exceptions.join('; '));
        if(await page.locator('#root').count()||await page.locator('body[data-static-home="true"]').count()!==1)throw new Error('Homepage must be standalone HTML');
        const app = await page.locator('main#main').innerText();
        if (app.length < 300) throw new Error('Homepage rendered too little content: ' + app.length);
        for (const route of ['register?role=creator', 'register?role=company', 'login', 'creators', 'campaigns', 'for-brands', 'for-creators', 'what-is-ugc', 'terms', 'privacy', 'blog', 'blog/كيف-تصبح-صانع-محتوى-UGC-بدون-متابعين', 'blog/أسعار-فيديوهات-UGC-في-السعودية','blog/كيف-تصور-فيديو-UGC-احترافي-بالجوال-من-المنزل/']) {
          const target = new URL(route, siteUrl).toString();
          const routeResponse = await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 });
          if (routeResponse?.status() !== 200) throw new Error('SEO route ' + route + ' must return HTTP 200, got ' + routeResponse?.status());
          if (route === 'blog' || route.startsWith('blog/')) {
            await page.locator('main#main h1').first().waitFor({ state: 'visible', timeout: 12000 });
            if (await page.locator('#root').count()) throw new Error('Blog page should be standalone HTML, not React: ' + route);
          } else {
            await page.locator('#root').locator('h1').first().waitFor({ state: 'visible', timeout: 12000 });
          }
          if(route==='for-creators'){
            const campaigns=page.locator('.seo-featured-campaigns');
            await campaigns.waitFor({state:'visible'});
            const links=await campaigns.locator('.campaign-title-link').evaluateAll(els=>els.map(el=>el.getAttribute('href')));
            if(links.length>6||links.length!==new Set(links).size||links.some(h=>!/^\/campaigns\/[a-z0-9-]+\/$/i.test(h)))throw new Error('Invalid featured campaigns');
            if(await campaigns.locator('.seo-featured-action a').getAttribute('href')!=='/campaigns/')throw new Error('Campaigns CTA missing');
            await page.waitForFunction(()=>{
              const script=document.getElementById('seo-structured-data');
              if(!script)return false;
              const graph=JSON.parse(script.textContent)['@graph'];
              const actual=Array.from(document.querySelectorAll('.seo-featured-campaigns .campaign-title-link'),el=>el.getAttribute('href'));
              const listed=(graph.find(n=>n['@type']==='ItemList')?.itemListElement||[]).map(n=>new URL(n.item.url).pathname);
              return graph.some(n=>n['@type']==='CollectionPage')&&graph.some(n=>n['@type']==='BreadcrumbList')&&JSON.stringify(actual)===JSON.stringify(listed)
            },null,{timeout:15000});
            const expectedShareImage='https://ugcarabie.com/images/og/ugc-creator-registration-arabic.jpg';
            if(await page.locator('meta[property="og:image"]').getAttribute('content')!==expectedShareImage)throw new Error('Creator OG image missing');
            if(await page.locator('meta[name="twitter:image"]').getAttribute('content')!==expectedShareImage)throw new Error('Creator Twitter image missing');
            if(await page.locator('meta[name="twitter:card"]').getAttribute('content')!=='summary_large_image')throw new Error('Creator large image card missing');
            const shareResponse=await page.request.get(expectedShareImage);
            if(!shareResponse.ok()||!/^image\/jpeg/i.test(shareResponse.headers()['content-type']||''))throw new Error('Creator share image HTTP or MIME error');
            if(await page.locator('.seo-faq-item').count()!==10)throw new Error('Creator FAQ count');
            for(const country of ['السعودية','الإمارات','مصر']){
              if(await page.getByRole('link',{name:'شاهد فرص UGC في '+country}).count()!==1)throw new Error('Country link missing '+country);
            }
            if(await page.locator('h1').innerText()!=='ابدأ العمل كصانع محتوى UGC وتقدّم لحملات العلامات التجارية')throw new Error('Creator H1 mismatch');
            if(await page.locator('table.seo-price-table tbody tr').count()!==4)throw new Error('Creator income examples missing');
            if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw new Error('Creator landing horizontal overflow');
            await campaigns.screenshot({path:'screenshots/creator-featured-campaigns-'+test.name+'.png'});
          }
          if(route==='for-brands'){
            const brandShareImage="https://ugcarabie.com/images/og/ugc-video-services-for-brands-arabic.jpg";
            if(await page.locator('meta[property="og:image"]').getAttribute('content')!==brandShareImage)throw new Error('Brand OG image missing');
            if(await page.locator('meta[name="twitter:image"]').getAttribute('content')!==brandShareImage)throw new Error('Brand Twitter image missing');
            if(await page.locator('meta[name="twitter:card"]').getAttribute('content')!=='summary_large_image')throw new Error('Brand large image card missing');
            const brandShareResponse=await page.request.get(brandShareImage);
            if(!brandShareResponse.ok()||!/^image\/jpeg/i.test(brandShareResponse.headers()['content-type']||''))throw new Error('Brand share image HTTP or MIME error');
            const featured=page.locator('.seo-featured-creators');
            await featured.waitFor({state:'visible'});
            await featured.locator('.seo-featured-status').waitFor({state:'hidden',timeout:15000});
            const featuredLinks=await featured.locator('.seo-featured-grid .creator-card').evaluateAll(els=>els.map(el=>el.getAttribute('href')));
            if(featuredLinks.length>3||featuredLinks.some(h=>!/^\/creator\/[a-z0-9-]+\/$/i.test(h))||featuredLinks.length!==new Set(featuredLinks).size)throw new Error('Invalid featured creator profiles');
            if(await featured.locator('.seo-featured-action a').getAttribute('href')!=='/creators/')throw new Error('Featured directory link missing');
            await page.waitForFunction(expected=>{
              const script=document.getElementById('seo-structured-data');
              if(!script)return false;
              const graph=JSON.parse(script.textContent)['@graph'];
              const list=graph.find(n=>n['@type']==='ItemList');
              const actual=(list?.itemListElement||[]).map(n=>new URL(n.item.url).pathname);
              return graph.some(n=>n['@type']==='Service')&&graph.some(n=>n['@type']==='BreadcrumbList')&&JSON.stringify(actual)===JSON.stringify(expected)
            },featuredLinks,{timeout:15000});
            if(await featured.evaluate(el=>el.scrollWidth>el.clientWidth+1))throw new Error('Featured profiles horizontal overflow');
            await featured.screenshot({path:'screenshots/brand-featured-creators-'+test.name+'.png'});
            const section=page.locator('.seo-creator-services');
            await section.waitFor({state:'visible'});
            if(await section.locator('.seo-service-card').count()!==3)throw new Error('Brand creator services cards missing');
            const cta=section.locator('.seo-service-cta a');
            if(await cta.getAttribute('href')!=='/creators/')throw new Error('Brand creator CTA target incorrect');
            await cta.scrollIntoViewIfNeeded();
            if(!await cta.isVisible())throw new Error('Brand creator CTA not visible');
            if(await section.evaluate(el=>el.scrollWidth>el.clientWidth+1))throw new Error('Brand creator section horizontal overflow');
            if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw new Error('Brand landing horizontal overflow');
            await section.screenshot({path:'screenshots/brand-creator-services-'+test.name+'.png'});
          }
          if(route==='blog/كيف-تصور-فيديو-UGC-احترافي-بالجوال-من-المنزل/'){
            if(await page.locator('h1').count()!==1)throw new Error('UGC shooting guide H1');
            if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw new Error('UGC shooting guide horizontal overflow');
            await page.locator('#shoot-check input').first().check();
            if(!((await page.locator('#shoot-score').innerText()).includes('1 من 10')))throw new Error('UGC checklist failed');
            await page.locator('#shoot-reset').click();
            await page.locator('#demo-next').click();
            if(!((await page.locator('#demo-status').innerText()).includes('السياق')))throw new Error('UGC storyboard next failed');
            await page.locator('#demo-prev').click();
            const img=page.locator('.blog-image-large img');
            await img.waitFor({state:'visible'});
            if(!await img.evaluate(el=>el.complete&&el.naturalWidth>0))throw new Error('UGC cover missing');
            await page.screenshot({path:'screenshots/ugc-shoot-'+test.name+'.png',fullPage:true});
          }
          if (exceptions.length) throw new Error('JS error on ' + route + ': ' + exceptions.join('; '));
        }
        const homepage = await page.request.get(siteUrl);
        const homepageHtml = await homepage.text();
        if (homepage.status() !== 200 || !homepageHtml.includes('rel="canonical"')) throw new Error('Home SEO HTML missing');
        if(!homepageHtml.includes('data-static-home="true"')||homepageHtml.includes('id="root"'))throw new Error('Homepage served SPA');
        for(const section of ['hero-layout','home-search','category-grid','creator-grid','campaign-grid','steps-grid','seo-home-cards','ugc-tools-home','blog-post-grid','cta-box'])if(!homepageHtml.includes(section))throw new Error('Missing HTML homepage section '+section);
        const homeShareImage="https://ugcarabie.com/images/og/ugc-arabie-arabic-creator-platform.jpg";
        if(!homepageHtml.includes('<meta property="og:image" content="'+homeShareImage+'" />')||!homepageHtml.includes('<meta name="twitter:image" content="'+homeShareImage+'" />')||!homepageHtml.includes('<meta name="twitter:card" content="summary_large_image" />'))throw new Error('Home social preview metadata missing');
        const homeShareResponse=await page.request.get(homeShareImage);
        if(!homeShareResponse.ok()||!/^image\/jpeg/i.test(homeShareResponse.headers()['content-type']||''))throw new Error('Home share image HTTP or MIME error');

        for (const slug of ['for-brands','for-creators','what-is-ugc']) {
          const res = await page.request.get(new URL('/'+slug+'/',siteUrl).toString());
          const html = await res.text();
          if (res.status() !== 200 || !html.includes('rel="canonical"') || !html.includes('application/ld+json')) throw new Error('SEO '+slug+' metadata or HTTP 200 missing');
          if (!html.includes('<h2>') || !html.includes('أسئلة شائعة')) throw new Error('SEO '+slug+' body not prerendered');
        }
        for (const slug of ['كيف-تصبح-صانع-محتوى-UGC-بدون-متابعين','كيف-تختار-صانع-محتوى-UGC-لعلامتك','أسعار-فيديوهات-UGC-في-السعودية','كيف-تصور-فيديو-UGC-احترافي-بالجوال-من-المنزل']) {
          const endpoint = new URL('/blog/'+slug+'/',siteUrl).toString();
          const result = await page.request.get(endpoint);
          const html = await result.text();
          if(result.status()!==200) throw new Error('Blog direct HTML must return 200 '+slug+': '+result.status());
          if(!html.includes('BlogPosting') || !html.includes('BreadcrumbList') || !html.includes('rel="canonical"')) throw new Error('Blog HTML metadata missing: '+slug);
          if(!html.includes('<h2>') || !html.includes('meta name="description"')) throw new Error('Blog content missing: '+slug);
        }
        const sitemap = await page.request.get(new URL('/sitemap.xml',siteUrl).toString(), {maxRedirects:0});
        const xml=await sitemap.text();
        if (sitemap.status() !== 200 || !xml.includes('<urlset')) throw new Error('SEO sitemap unavailable');
        // Verify the actual canonical URLs, not just a final 200 after redirects.
        if(test.name==='desktop'){
          const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].replace(/&amp;/g,'&'));
          if(!urls.length)throw new Error('Empty sitemap');
          for(const url of urls){
            const result=await page.request.get(url,{maxRedirects:0,timeout:30000});
            if(result.status()!==200)throw new Error('Sitemap URL not direct HTTP 200: '+url+' '+result.status()+' location: '+(result.headers().location||''));
            const html=await result.text(),canonical=html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];
            if(!canonical||new URL(canonical).href!==new URL(url).href)throw new Error('Canonical mismatch: '+url);
            if(/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html))throw new Error('Sitemap URL marked noindex: '+url);
          }
          const source=new URL('/for-brands',siteUrl).toString();
          const target=new URL('/for-brands/',siteUrl).toString();
          const first=await page.request.get(source,{maxRedirects:0,timeout:30000});
          if(first.status()>=300&&first.status()<400){
            const location=first.headers().location;
            if(!location||new URL(location,source).href!==target)throw new Error('Unexpected for-brands redirect: '+first.status()+' '+location);
          }else if(first.status()!==200)throw new Error('Noncanonical for-brands HTTP '+first.status());
          console.log('PASS: '+urls.length+' canonical sitemap URLs direct HTTP 200; /for-brands status '+first.status());
        }
        const robots = await page.request.get(new URL('/robots.txt',siteUrl).toString());
        if (robots.status() !== 200 || !(await robots.text()).includes('Sitemap:')) throw new Error('SEO robots unavailable');
        for (const slug of ['terms','privacy']) {
          const response = await page.request.get(new URL('/'+slug+'/',siteUrl).toString());
          const body = await response.text();
          if (response.status() !== 200) throw new Error('Legal page /'+slug+'/ HTTP '+response.status());
          if (!body.includes('Viva Media Creative') || !body.includes('name="robots" content="noindex')) throw new Error('Legal attribution or noindex missing on '+slug);
          if (!body.includes('<h2>') || !body.includes('info@ugcarabie.com') || body.includes('معلومات قانونية تحتاج استكمالاً')) throw new Error('Legal content not pre-rendered on '+slug);
        }
                const privateSeo = await page.request.get(new URL('/login/',siteUrl).toString());
        if (privateSeo.status() !== 200 || !(await privateSeo.text()).includes('content="noindex,follow"')) throw new Error('Private route noindex missing');
        await page.goto(siteUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.locator('h1').first().waitFor({ state: 'visible', timeout: 12000 });
        await page.screenshot({ path: 'screenshots/' + test.name + '.png', fullPage: false });
        console.log(test.name + ': PASS, HTTP 200, heading and homepage content visible');
        passed = true;
        break;
      } catch (err) {
        lastError = err;
        console.warn(test.name + ', attempt ' + attempt + ': ' + err.message);
        if (attempt < 6) await new Promise(resolve => setTimeout(resolve, 5000));
      } finally {
        await page.close();
      }
    }
    if (!passed) throw lastError;
  }
} finally {
  await browser.close();
}
