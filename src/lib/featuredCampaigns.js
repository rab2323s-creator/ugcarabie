import {managedCampaigns} from './managedCampaigns.js'
// Only published opportunities from the existing marketplace; no sample campaigns.
export function selectFeaturedCampaigns(rows=[]){
 const seen=new Set()
 return [...managedCampaigns,...[...rows].sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))||String(a.id).localeCompare(String(b.id)))]
 .filter(c=>c?.status==='published'&&typeof c.id==='string'&&/^[a-z0-9-]+$/i.test(c.id)&&typeof c.title==='string'&&c.title.trim())
 .filter(c=>{if(seen.has(c.id))return false;seen.add(c.id);return true}).slice(0,6)
}
const inFlight=new WeakMap()
export function fetchFeaturedCampaigns(client){
 if(!client)return Promise.resolve(selectFeaturedCampaigns())
 if(inFlight.has(client))return inFlight.get(client)
 const request=(async()=>{
  const {data,error}=await client.from('campaigns').select('id,title,description,category,country,budget_min,budget_max,deliverables,created_at,status,company:profiles!campaigns_company_id_fkey(display_name)').eq('status','published').order('created_at',{ascending:false}).order('id',{ascending:true}).limit(6)
  if(error)throw error
  return selectFeaturedCampaigns(data||[])
 })().finally(()=>inFlight.delete(client))
 inFlight.set(client,request)
 return request
}
