import React,{useEffect,useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {ArrowLeft,ArrowUpLeft,CheckCircle2,Lightbulb,Search,BriefcaseBusiness,BookOpen,ShoppingBag,Video,Layers} from 'lucide-react'
import {seoPages} from '../lib/seoContent'
import {ResourceLink} from '../components/Resources'
import {CreatorCard,CampaignCard} from '../components/Cards'
import {selectFeaturedCampaigns,fetchFeaturedCampaigns} from '../lib/featuredCampaigns'
import {supabase} from '../lib/supabase'
import {fetchFeaturedCreators} from '../lib/brandSchema'

const serviceIcons={shop:ShoppingBag,video:Video,layers:Layers}

function FeaturedCreators({content}){
 const [creators,setCreators]=useState([])
 const [loading,setLoading]=useState(Boolean(supabase))
 useEffect(()=>{
  if(!supabase)return
  let active=true
  fetchFeaturedCreators(supabase).then(rows=>{if(active){setCreators(rows);setLoading(false)}},()=>{if(active){setCreators([]);setLoading(false)}})
  return()=>{active=false}
 },[])
 return <section className="seo-featured-creators" aria-labelledby="seo-featured-creators-title">
  <header><div><h2 id="seo-featured-creators-title">{content.title}</h2><p>{content.description}</p></div></header>
  {loading?<p className="seo-featured-status" role="status">جاري تحميل ملفات المبدعين…</p>:creators.length>0?<div className="creator-grid seo-featured-grid">{creators.map(c=><CreatorCard key={c.user_id} creator={c}/>)}</div>:null}
  <div className="seo-featured-action"><Link className="btn btn-primary" to={content.href}>{content.label}<ArrowLeft size={18} aria-hidden="true"/></Link></div>
 </section>
}

function FeaturedCampaigns({content}){
 const [campaigns,setCampaigns]=useState(()=>selectFeaturedCampaigns())
 useEffect(()=>{
  let active=true
  fetchFeaturedCampaigns(supabase).then(rows=>{if(active)setCampaigns(rows)},()=>{})
  return()=>{active=false}
 },[])
 return <section className="seo-featured-campaigns" aria-labelledby="seo-featured-campaigns-title">
  <header><h2 id="seo-featured-campaigns-title">{content.title}</h2><p>{content.description}</p></header>
  {campaigns.length>0?<div className="campaign-grid seo-campaign-grid">{campaigns.map(c=><CampaignCard key={c.id} campaign={c}/>)}</div>:<p>راجع قسم الحملات للاطلاع على الفرص عند نشرها.</p>}
  <div className="seo-featured-action"><Link className="btn btn-primary" to={content.href}>{content.label}<ArrowLeft size={18} aria-hidden="true"/></Link></div>
 </section>
}

export default function SearchLanding(){
 const {pathname}=useLocation()
 const page=seoPages[pathname.replace(/\/$/,'')]
 if(!page)return null
 return <article className="container search-landing" lang="ar" dir="rtl">
  <nav className="seo-breadcrumb" aria-label="مسار التصفح">
   <Link to="/">الرئيسية</Link><span aria-hidden="true"> / </span><span aria-current="page">{page.eyebrow}</span>
  </nav>
  <header className="seo-hero">
   <div className="eyebrow"><Search size={16}/>{page.eyebrow}</div>
   <h1>{page.heading}</h1>
   <p className="seo-lead">{page.lead}</p>
   <div className="seo-actions">{page.actions.map((a,i)=><Link key={a.href} to={a.href} className={i===0?'btn btn-primary':'btn btn-outline'}>{a.label}<ArrowLeft size={17}/></Link>)}</div>
  </header>
  {page.featuredCreators&&<FeaturedCreators content={page.featuredCreators}/>}
  {page.featuredCampaigns&&<FeaturedCampaigns content={page.featuredCampaigns}/>}
  <div className="seo-page-grid">
   <div className="seo-article">
    {page.sections.map((section,i)=><section className={section.layout==='creator-services'?'seo-content-section seo-creator-services':'seo-content-section'} key={i}>
     <h2>{section.title}</h2>
     {section.paragraphs?.map((p,j)=><p key={j}>{p}</p>)}
     {section.table&&<div className="seo-table-wrap"><table className="seo-price-table"><caption>{section.table.caption}</caption><thead><tr>{section.table.headers.map((h,j)=><th scope="col" key={j}>{h}</th>)}</tr></thead><tbody>{section.table.rows.map((cells,j)=><tr key={j}>{cells.map((cell,k)=>k===0?<th scope="row" key={k}>{cell}</th>:<td key={k}>{cell}</td>)}</tr>)}</tbody></table></div>}
     {section.afterTable?.map((p,j)=><p key={j}>{p}</p>)}
     {section.items?.length>0&&(section.layout==='creator-services'?<div className="seo-service-grid">{section.items.map((item,j)=>{const Icon=serviceIcons[item.icon]||CheckCircle2;return <div className="seo-service-card" key={j}><span className="seo-service-icon" aria-hidden="true"><Icon size={23}/></span><h3>{item.heading}</h3><p>{item.text}</p></div>})}</div>:<div className="seo-item-grid">{section.items.map((item,j)=><div className="seo-info-item" key={j}><h3><CheckCircle2 size={18}/>{item.heading}</h3><p>{item.text}</p></div>)}</div>)}
     {section.cta&&<div className="seo-service-cta"><p>{section.cta.description}</p><Link className="btn btn-primary" to={section.cta.href}>{section.cta.label}<ArrowLeft size={17} aria-hidden="true"/></Link></div>}
     {section.bullets?.length>0&&<ul className="seo-checklist">{section.bullets.map((point,j)=><li key={j}>{point}</li>)}</ul>}
     {section.links?.length>0&&<div className="seo-context-links">{section.links.map(a=><ResourceLink href={a.href} key={a.href} className="seo-context-resource"><span>{a.type&&<small>{a.type}</small>}<strong>{a.label}</strong>{a.description&&<span className="seo-context-description">{a.description}</span>}</span><ArrowUpLeft size={17}/></ResourceLink>)}</div>}
    </section>)}
    <section className="seo-content-section seo-faq" aria-labelledby="seo-faq-title">
     <h2 id="seo-faq-title">أسئلة شائعة</h2>
     {page.faq.map((item,i)=><div className="seo-faq-item" key={i}><h3>{item.question}</h3><p>{item.answer}</p></div>)}
    </section>
   </div>
   <aside className="seo-aside" aria-label="روابط مفيدة">
    <div className="seo-aside-card">
     <Lightbulb size={23}/>
     <h2>الخطوة التالية</h2>
     <p>اختَر المسار الأقرب لاحتياجك واطّلع على الملفات أو الحملات المتاحة.</p>
     {page.actions.map(a=><ResourceLink key={a.href} href={a.href}>{a.label}<ArrowUpLeft size={16}/></ResourceLink>)}
    </div>
    <div className="seo-aside-card">
     <BookOpen size={23}/>
     <h2>اقرأ أيضاً</h2>
     {page.related.map(a=><ResourceLink key={a.href} href={a.href}>{a.label}<ArrowUpLeft size={16}/></ResourceLink>)}
    </div>
   </aside>
  </div>
  <section className="seo-bottom-cta">
   <div>{page===seoPages['/for-brands']?<><h2>جاهز لطلب فيديوهات UGC لعلامتك التجارية؟</h2><p>أنشئ حساب شركة وانشر حملة بالمخرجات والميزانية التي تناسبك.</p></>:<>{page===seoPages['/for-creators']?<><h2>جاهز تبدأ العمل كصانع محتوى UGC؟</h2><p>أنشئ ملفك المهني وأضف نماذج أعمالك للتقديم على الحملات المناسبة بعد الاعتماد.</p></>:<><h2>ابدأ خطوتك مع UGC Arabie</h2><p>تعرّف على المبدعين والحملات الحقيقية المتاحة في المنصة.</p></>}</>}</div>
   <div className="seo-actions">{page.actions.map((a,i)=><Link key={a.href} to={a.href} className={i===0?'btn btn-white':'btn btn-outline-white'}>{a.label}<ArrowLeft size={17}/></Link>)}</div>
  </section>
 </article>
}
