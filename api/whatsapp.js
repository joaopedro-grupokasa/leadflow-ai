import {validSignature,phone} from '../lib/core.js';
import {commercial,optout,stopped,instructions} from '../lib/policy.js';
import {db} from './data.js';
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
if(req.method==='GET')return process.env.WHATSAPP_VERIFY_TOKEN&&req.query['hub.verify_token']===process.env.WHATSAPP_VERIFY_TOKEN&&req.query['hub.mode']==='subscribe'?res.status(200).send(req.query['hub.challenge']):res.status(403).end();
if(req.method!=='POST')return res.status(405).end();
try{let chunks=[],size=0;for await(let part of req){size+=part.length;if(size>2000000)return res.status(413).end();chunks.push(part);}let raw=Buffer.concat(chunks);if(!validSignature(raw,req.headers['x-hub-signature-256'],process.env.WHATSAPP_APP_SECRET))return res.status(403).end();
for(let entry of JSON.parse(raw).entry||[])for(let change of entry.changes||[]){let v=change.value||{},pid=v.metadata?.phone_number_id;if(!pid||!['messages','smb_message_echoes','message_echoes'].includes(change.field))continue;let [channel]=await db('leadflow_channels',{phone_number_id:`eq.${pid}`});if(!channel)continue;let c=channel.company_id,q={company_id:`eq.${c}`};
for(let [msg,direction] of [...(v.messages||[]).map(x=>[x,'inbound']),...(v.message_echoes||v.smb_message_echoes||[]).map(x=>[x,'outbound'])]){let p=phone('+'+(direction==='inbound'?msg.from:msg.to));if(!p||!msg.id||msg.group_id||p===process.env.ADMIN_PHONE)continue;
if((await db('lf_blocks',{...q,phone:`eq.${p}`})).length)continue;
let [l]=await db('leads',{...q,phone:`eq.${p}`});let text=msg.text?.body||'';if(optout(text)){if(l)await db('leads',{...q,id:`eq.${l.id}`},'PATCH',{contact_permission:'denied',status:'do_not_contact',human_takeover:true});else await db('lf_blocks',{on_conflict:'company_id,phone'},'POST',{company_id:c,phone:p},'resolution=ignore-duplicates,return=minimal');continue;}
if(l?.privacy==='personal'||l?.contact_permission==='denied')continue;
if(!l||l.privacy!=='commercial'){if(direction!=='inbound'||!commercial(text))continue;await db('leads',{on_conflict:'company_id,phone'},'POST',{company_id:c,phone:p,privacy:'review'},'resolution=ignore-duplicates,return=minimal');continue;}
if(!text)continue;let time=new Date(Number(msg.timestamp)*1000);if(!Number.isFinite(+time))continue;
let inserted=await db('messages',{on_conflict:'company_id,external_id'},'POST',{company_id:c,lead_id:l.id,external_id:msg.id,direction,sender_type:direction==='inbound'?'customer':'human',content:text,message_type:'text',created_at:time.toISOString()},'resolution=ignore-duplicates,return=representation');if(!inserted.length)continue;
if(direction==='outbound'){await db('leads',{...q,id:`eq.${l.id}`},'PATCH',{human_takeover:true,last_outbound_at:time.toISOString()});continue;}
await db('leads',{...q,id:`eq.${l.id}`},'PATCH',{last_inbound_at:time.toISOString()});
// Deliberately limited to explicitly allowlisted test recipients. No bulk sends.
let [settings]=await db('company_settings',q);if(!settings?.ai_enabled||stopped(l)||process.env.PILOT_COMPANY_ID!==c||process.env.TEST_PHONE_NUMBER_ID!==pid||!process.env.TEST_RECIPIENTS?.split(',').map(x=>x.trim()).includes(p)||Date.now()-+time>23*3600000)continue;
let response=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',store:false,messages:[{role:'system',content:instructions},{role:'user',content:JSON.stringify({project:l.original_project,text})}]})});if(!response.ok)continue;let reply=(await response.json()).choices?.[0]?.message?.content;if(!reply)continue;
let [fresh]=await db('leads',{...q,id:`eq.${l.id}`});let [setting]=await db('company_settings',q);if(stopped(fresh)||!setting?.ai_enabled||(await db('lf_blocks',{...q,phone:`eq.${p}`})).length)continue;
let version=process.env.WHATSAPP_API_VERSION;if(!/^v\d+\.\d+$/.test(version||''))continue;let sent=await fetch(`https://graph.facebook.com/${version}/${pid}/messages`,{method:'POST',headers:{Authorization:`Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to:p,type:'text',text:{body:reply.slice(0,1500)}})});if(sent.ok){let id=(await sent.json()).messages?.[0]?.id;if(id)await db('messages',{on_conflict:'company_id,external_id'},'POST',{company_id:c,lead_id:l.id,external_id:id,direction:'outbound',sender_type:'ai',content:reply.slice(0,1500),message_type:'text'},'resolution=ignore-duplicates,return=minimal');await db('leads',{...q,id:`eq.${l.id}`},'PATCH',{last_outbound_at:new Date().toISOString()});}
}}
return res.status(200).send('OK');}catch{return res.status(500).send('Erro ao processar evento');}}
