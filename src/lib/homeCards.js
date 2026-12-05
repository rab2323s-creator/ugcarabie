import {icon} from '../../scripts/home-icons.mjs'
import {sampleCreators} from './demoCreators.js'
import {managedCampaigns,campaignInquiryLink} from './managedCampaigns.js'

export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const esc=escapeHtml
const safeSlug=s=>typeof s==='string'&&/^[a-z0-9-]{3,100}$/i.test(s)
const safeUuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
function safeImage(value){
 try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}
}
function money(n){return n==null||n===''?'حسب الاتفاق':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(Number(n))}
export function publicCreators(rows){
 return (rows||[]).filter(c=>c.approved===true&&c.profile?.role==='creator'&&safeSlug(c.profile.slug))
 .sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))||String(a.user_id).localeCompare(String(b.user_id))).slice(0,4)
}
function creatorCard(c,demo){
 const p=c.profile||{},name=esc(p.display_name),avatar=safeImage(p.avatar_url),tag=demo?'div':'a'
 const attrs=demo?'':' href="/creator/'+encodeURIComponent(p.slug)+'/"'
 return '<'+tag+attrs+' class="creator-card" aria-label="ملف المبدع '+name+'">'+
 '<div class="creator-photo">'+(avatar?'<img src="'+esc(avatar)+'" alt="صورة '+name+'" loading="lazy">':'<div class="avatar-fallback">'+esc(p.display_name?.slice(0,1)||'U')+'</div>')+
 '<span class="creator-hover">'+icon('ArrowUpLeft',18)+'</span>'+(demo?'<span class="photo-demo">نموذج</span>':'')+'</div>'+
 '<div class="creator-card-body"><div class="creator-title-row"><h3>'+name+'</h3><span class="country">'+icon('MapPin',13)+esc(p.country||'عربي')+'</span></div><p class="creator-subtitle">'+esc(c.headline||'صانع محتوى UGC')+'</p>'+
 '<div class="creator-tags">'+(Array.isArray(c.niches)?c.niches.slice(0,2).map(n=>'<span>'+esc(n)+'</span>').join(''):'')+'</div>'+
 '<div class="creator-price"><span>تبدأ من <b>'+esc(money(c.starting_price))+'</b></span><span class="text-link">عرض الملف '+icon('ArrowLeft',14)+'</span></div></div></'+tag+'>'
}
export function creatorMarkup(rows){
 const approved=publicCreators(rows),demo=approved.length===0
 return (demo?'<div class="demo-notice">هذه أمثلة توضيحية للتصميم وليست حسابات مبدعين أو حملات حقيقية. ستظهر البيانات الفعلية بعد التسجيل واعتماد الحسابات أو نشر الحملات.</div>':'')+
 '<div class="creator-grid">'+(demo?sampleCreators:approved).map(c=>creatorCard(c,demo)).join('')+'</div>'
}
export function campaignMarkup(rows){
 const visible=[...managedCampaigns,...(rows||[]).filter(c=>c.status==='published'&&safeUuid(c.id)&&!managedCampaigns.some(m=>m.id===c.id))].slice(0,3)
 return visible.length?visible.map(c=>{
 const url='/campaigns/'+encodeURIComponent(c.id)+'/',company=c.company?.display_name||'شركة'
 return '<article class="campaign-card"><div class="campaign-card-top"><span class="pill pale">'+icon('BriefcaseBusiness',14)+' '+esc(c.category)+'</span><span class="country">'+icon('MapPin',14)+' '+esc(c.country)+'</span></div>'+
 '<div class="campaign-company"><span class="company-monogram">'+esc((c.company?.display_name||'ع').slice(0,1))+'</span><span>'+esc(company)+'</span></div>'+
 '<h3><a class="campaign-title-link" href="'+url+'">'+esc(c.title)+'</a></h3><p class="clamp2">'+esc(c.description)+'</p>'+
 '<div class="campaign-meta"><span>'+icon('Wallet',15)+' '+esc(money(c.budget_min))+' – '+esc(money(c.budget_max))+'</span><span>'+esc(c.deliverables||'فيديو UGC')+'</span></div>'+
 '<div class="campaign-bottom"><a href="'+url+'">تفاصيل الفرصة '+icon('ArrowLeft',16)+'</a><a href="'+url+'" class="circle-arrow" aria-label="تفاصيل '+esc(c.title)+'">'+icon('ArrowUpLeft',19)+'</a></div>'+
 (c.managed?'<a class="campaign-apply-link" href="'+esc(campaignInquiryLink(c))+'">تواصل معنا للتقديم '+icon('ArrowLeft',16)+'</a>':'')+'</article>'
 }).join(''):'<div class="empty-inline">الحملات الجديدة رح تظهر هون فور نشرها.</div>'
}
