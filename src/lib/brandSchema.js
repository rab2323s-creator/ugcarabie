// Single source of truth for brand landing structured data in HTML and React.
const SITE='https://ugcarabie.com'
const PAGE=SITE+'/for-brands/'
const ref=id=>({'@id':id})
export const featuredCreatorLimit=3
export function selectFeaturedCreators(rows=[]){
 const seen=new Set()
 return [...rows].filter(c=>c?.approved===true&&c.profile?.role==='creator'&&typeof c.profile.slug==='string'&&/^[a-z0-9-]{3,100}$/i.test(c.profile.slug)&&typeof c.profile.display_name==='string'&&c.profile.display_name.trim())
  .sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))||String(a.user_id).localeCompare(String(b.user_id)))
  .filter(c=>{if(seen.has(c.profile.slug))return false;seen.add(c.profile.slug);return true}).slice(0,featuredCreatorLimit)
}
// Deduplicate concurrent public API reads from SeoHead and the visible cards.
const inFlight=new WeakMap()
export function fetchFeaturedCreators(client){
 if(!client)return Promise.resolve([])
 if(inFlight.has(client))return inFlight.get(client)
 const request=(async()=>{
  const rows=[]
  for(let start=0;start<10000;start+=100){
   const {data,error}=await client.from('creator_profiles').select('user_id,headline,niches,starting_price,approved,created_at,profile:profiles!creator_profiles_user_id_fkey(display_name,avatar_url,country,slug,role)').eq('approved',true).order('created_at',{ascending:false}).order('user_id',{ascending:true}).range(start,start+99)
   if(error)throw error
   rows.push(...(data||[]))
   const selected=selectFeaturedCreators(rows)
   if(selected.length===featuredCreatorLimit||(data||[]).length<100)return selected
  }
  return selectFeaturedCreators(rows)
 })().finally(()=>inFlight.delete(client))
 inFlight.set(client,request)
 return request
}
export function brandLandingSchema(entry,rows=[]){
 const pageId=PAGE+'#webpage',serviceId=PAGE+'#service',breadcrumbId=PAGE+'#breadcrumb',listId=PAGE+'#featured-creators'
 const featured=selectFeaturedCreators(rows)
 const page={'@type':'WebPage','@id':pageId,url:PAGE,name:entry.title,headline:entry.heading,description:entry.description,inLanguage:'ar',isPartOf:ref(SITE+'/#website'),publisher:ref(SITE+'/#organization'),mainEntity:ref(serviceId),breadcrumb:ref(breadcrumbId),...(featured.length?{mentions:ref(listId)}:{})}
 const service={'@type':'Service','@id':serviceId,url:PAGE,name:'خدمات UGC للشركات والمتاجر الإلكترونية',serviceType:'ربط الشركات والمتاجر الإلكترونية بصناع محتوى UGC لإنتاج فيديوهات المنتجات والمحتوى الإعلاني',description:'منصة لاستعراض ملفات صناع محتوى UGC المعتمدين ونماذج أعمالهم ونشر حملات التعاون وفق متطلبات الشركات وميزانيتها.',provider:ref(SITE+'/#organization'),areaServed:[{'@type':'Country',name:'السعودية'},{'@type':'Country',name:'الإمارات العربية المتحدة'},{'@type':'Country',name:'مصر'},'العالم العربي'],audience:{'@type':'BusinessAudience',audienceType:'الشركات والمتاجر الإلكترونية والعلامات التجارية وأصحاب المشاريع'},availableChannel:{'@type':'ServiceChannel',serviceUrl:PAGE,availableLanguage:'ar'},mainEntityOfPage:ref(pageId)}
 const breadcrumb={'@type':'BreadcrumbList','@id':breadcrumbId,itemListElement:[{'@type':'ListItem',position:1,name:'الرئيسية',item:SITE+'/'},{'@type':'ListItem',position:2,name:entry.eyebrow,item:PAGE}]}
 const nodes=[page,service,breadcrumb]
 if(featured.length){
  nodes.push({'@type':'ItemList','@id':listId,name:entry.featuredCreators.title,description:entry.featuredCreators.description,itemListOrder:'https://schema.org/ItemListOrderDescending',itemListElement:featured.map((c,i)=>({'@type':'ListItem',position:i+1,item:{'@type':'ProfilePage',url:SITE+'/creator/'+c.profile.slug+'/',name:c.profile.display_name,mainEntity:{'@type':'Person',name:c.profile.display_name}}}))})
 }
 return nodes
}
