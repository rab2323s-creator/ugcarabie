// Shared structured data for the creator landing. Campaigns are freelance
// collaboration opportunities, not verified employment listings (no JobPosting).
const SITE='https://ugcarabie.com'
const PAGE=SITE+'/for-creators/'
const ref=id=>({'@id':id})
export function creatorLandingSchema(entry,campaigns=[]){
 const pageId=PAGE+'#webpage',crumbId=PAGE+'#breadcrumb',listId=PAGE+'#featured-campaigns'
 const page={'@type':'CollectionPage','@id':pageId,url:PAGE,name:entry.title,headline:entry.heading,description:entry.description,inLanguage:'ar',isPartOf:ref(SITE+'/#website'),publisher:ref(SITE+'/#organization'),breadcrumb:ref(crumbId),audience:{'@type':'Audience',audienceType:'صناع محتوى UGC والباحثون عن فرص تعاون مستقل في العالم العربي'},...(campaigns.length?{mainEntity:ref(listId)}:{})}
 const breadcrumb={'@type':'BreadcrumbList','@id':crumbId,itemListElement:[{'@type':'ListItem',position:1,name:'الرئيسية',item:SITE+'/'},{'@type':'ListItem',position:2,name:entry.eyebrow,item:PAGE}]}
 const nodes=[page,breadcrumb]
 if(campaigns.length)nodes.push({'@type':'ItemList','@id':listId,name:entry.featuredCampaigns.title,description:entry.featuredCampaigns.description,itemListElement:campaigns.map((c,i)=>({'@type':'ListItem',position:i+1,item:{'@type':'WebPage',url:SITE+'/campaigns/'+c.id+'/',name:c.title,inLanguage:'ar',...(c.description?{description:c.description}:{}),...(c.country?{spatialCoverage:{'@type':'Country',name:c.country}}:{})}}))})
 return nodes
}
