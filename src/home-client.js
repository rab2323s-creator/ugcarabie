// Homepage content is already in HTML; only progressive interactions are here.
import {supabase} from './lib/supabase.js'
import {creatorMarkup,campaignMarkup} from './lib/homeCards.js'
import {icon} from '../scripts/home-icons.mjs'

const form=document.getElementById('home-search'),input=form?.querySelector('input[name="q"]')
const tabs=[...document.querySelectorAll('[data-search-target]')]
for(const tab of tabs)tab.addEventListener('click',()=>{
 const target=tab.dataset.searchTarget
 if(target!=='creators'&&target!=='campaigns')return
 for(const item of tabs){
  const active=item===tab
  item.classList.toggle('selected',active)
  item.setAttribute('aria-pressed',String(active))
 }
 form.action='/'+target+'/'
 input.placeholder=target==='creators'?'ابحث عن تخصص أو اسم مبدع...':'ابحث عن فرصة أو مجال إعلاني...'
})

// Match the old React search behavior, using real document navigation.
 // With JavaScript disabled the same form uses the native GET action.
form?.addEventListener('submit',event=>{
 event.preventDefault()
 const destination=new URL(form.action,window.location.origin)
 if(destination.origin!==window.location.origin||!['/creators/','/campaigns/'].includes(destination.pathname))return
 destination.search=new URLSearchParams(new FormData(form)).toString()
 window.location.assign(destination.href)
})

const header=document.querySelector('.site-header'),nav=header?.querySelector('.nav-links'),menu=header?.querySelector('.hamburger')
const mobile=header?.querySelector('.mobile-actions'),desktop=header?.querySelector('.nav-actions')
function setMenu(open){
 if(!menu||!nav)return
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',open?'إغلاق القائمة':'فتح القائمة')
 menu.innerHTML=icon(open?'X':'Menu')
}
menu?.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'))
nav?.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false)})
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}})

const guestMobile=mobile?.innerHTML,guestDesktop=desktop?.innerHTML
let signedIn=false
function renderAuth(session){
 const next=Boolean(session?.user)
 if(next===signedIn||!mobile||!desktop)return
 signedIn=next
 // Constant templates: no account data enters HTML.
 mobile.innerHTML=next?'<a href="/dashboard/">لوحة التحكم</a><button type="button" data-sign-out>تسجيل خروج</button>':guestMobile
 desktop.innerHTML=next?'<a href="/dashboard/" class="btn btn-ghost btn-small">'+icon('LayoutDashboard',16)+' لوحة التحكم</a><button type="button" class="icon-button" title="تسجيل خروج" aria-label="تسجيل خروج" data-sign-out>'+icon('LogOut',18)+'</button>':guestDesktop
}
header?.addEventListener('click',async event=>{
 const button=event.target.closest('[data-sign-out]')
 if(!button||!supabase)return
 button.disabled=true
 try{
  const {error}=await supabase.auth.signOut()
  if(error)throw error
  renderAuth(null);setMenu(false)
 }catch{button.disabled=false}
})
function updateCards(id,markup){
 const target=document.getElementById(id)
 if(!target)return
 const template=document.createElement('template');template.innerHTML=markup
 if(target.innerHTML!==template.innerHTML)target.replaceChildren(template.content)
}
if(supabase){
 // The existing client still processes email-confirmation URLs and sessions.
 supabase.auth.onAuthStateChange((_event,session)=>renderAuth(session))
 supabase.auth.getSession().then(({data})=>renderAuth(data.session)).catch(()=>{})
 // Only public, approved/published records can refresh the static snapshot.
 supabase.from('creator_profiles').select('user_id,headline,niches,starting_price,approved,created_at,profile:profiles!creator_profiles_user_id_fkey(display_name,avatar_url,country,slug,role)').eq('approved',true).order('created_at',{ascending:false}).order('user_id',{ascending:true}).limit(4).then(({data,error})=>{
  if(!error)updateCards('home-creators',creatorMarkup(data))
 },()=>{})
 supabase.from('campaigns').select('id,title,description,category,country,budget_min,budget_max,deliverables,status,company:profiles!campaigns_company_id_fkey(display_name)').eq('status','published').order('created_at',{ascending:false}).limit(3).then(({data,error})=>{
  if(!error)updateCards('home-campaigns',campaignMarkup(data))
 },()=>{})
}
for(const image of document.querySelectorAll('.blog-image img')){
 const fallback=()=>{
  const placeholder=document.createElement('div')
  placeholder.className='blog-image-placeholder'
  placeholder.setAttribute('aria-label','صورة المقال غير مرفوعة بعد')
  placeholder.innerHTML='<span class="blog-image-symbol">'+icon('Image',26)+'</span><span>UGC Arabie <small>مجلة الإبداع</small></span>'
  image.replaceWith(placeholder)
 }
 image.addEventListener('error',fallback,{once:true})
 if(image.complete&&!image.naturalWidth)fallback()
}
