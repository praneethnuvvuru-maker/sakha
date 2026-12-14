export default {async fetch(req,env){
const path=new URL(req.url).pathname
if(Object.hasOwn(fontFiles,path))return new Response(Uint8Array.from(atob(fontFiles[path]),c=>c.charCodeAt(0)),{headers:{'Content-Type':path.endsWith('.webp')?'image/webp':path.endsWith('.mp3')?'audio/mpeg':path.endsWith('.ttf')?'font/ttf':'text/plain','Cache-Control':'private,max-age=86400'}})
if(path==='/flute.mp3'&&req.method==='GET'){
const bytes=Uint8Array.from(atob(melody),c=>c.charCodeAt(0))
return new Response(bytes,{headers:{'Content-Type':'audio/mpeg','Cache-Control':'private,max-age=86400'}})
}
const eleven=Boolean(env.ELEVENLABS_API_KEY&&env.ELEVENLABS_VOICE_ID)
const provider=eleven?'ElevenLabs':env.SARVAM_API_KEY?'Sarvam':''
const json=data=>Response.json(data,{headers:{'Cache-Control':'no-store'}})
if(path==='/firebase-applet-config.json'&&req.method==='GET')return new Response(firebaseCfg,{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}})
if(req.method==='GET' && path==='/')return new Response(html.replace('const provider=""','const provider='+JSON.stringify(provider)).replace('const live=false','const live='+Boolean(env.OPENAI_API_KEY)),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
if(!['/reply','/voice'].includes(path)||req.method!=='POST'||req.headers.get('Origin')!==new URL(req.url).origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return new Response(null,{status:403})
if(path==='/voice'){
 if(!provider)return json({offline:true})
 try{
 const {text,l,model}=await req.json()
 if(typeof text!=='string'||!text.trim()||text.length>1800||text.includes('॥')||![0,1,2].includes(l))throw Error()
 if(eleven){
 const input=text.replace(/(?:\+?\d[\s()-]*){10,}/g,'').trim()
 if(!input)return json({error:true})
 const model_id=['eleven_multilingual_v2','eleven_v3','eleven_flash_v2_5'].includes(model)?model:'eleven_v4'
 const v4=model_id==='eleven_v4'
 const result=await fetch('https://api.elevenlabs.io/v1/'+(v4?'text-to-dialogue':'text-to-speech/'+encodeURIComponent(env.ELEVENLABS_VOICE_ID))+'?output_format=mp3_44100_128',{
 method:'POST',headers:{'xi-api-key':env.ELEVENLABS_API_KEY,'Content-Type':'application/json',Accept:'audio/mpeg'},
 body:JSON.stringify(v4?{model_id,inputs:[{text:input,voice_id:env.ELEVENLABS_VOICE_ID}]}:{text:input,model_id}),
 signal:AbortSignal.timeout(25000)})
 if(!result.ok)return json({error:true})
 return new Response(result.body,{headers:{'Content-Type':'audio/mpeg','Cache-Control':'no-store'}})
 }
 const result=await fetch('https://api.sarvam.ai/text-to-speech',{method:'POST',headers:{'api-subscription-key':env.SARVAM_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'bulbul:v4-flash',language_code:l?'hi-IN':'en-IN',speaker:l?'shubh_hi_devotional':env.SARVAM_EN_VOICE||'shubh_hi_devotional',text:text.replace(/(?:\+?\d[\s()-]*){10,}/g,''),pace:0.93,temperature:0.45,output_audio_codec:'wav'}),signal:AbortSignal.timeout(15000)})
 if(!result.ok)throw Error()
 const {audios}=await result.json()
 return json({audio:audios[0]})
 }catch{return json({error:true})}
}
if(!env.OPENAI_API_KEY)return json({offline:true})
try{
let {history,l,focusTopic}=await req.json()
if(!Array.isArray(history)||!history.length||history.length>8||![0,1,2].includes(l))throw Error()
let messages=history.map(({role,text})=>{
if(!['assistant','user'].includes(role)||typeof text!=='string'||text.length>1500)throw Error()
return {role,content:text.replace(/(?:\+?\d[\s()-]*){10,}/g,'[phone]')}
})
const ask=async(route,data)=>{
let r=await fetch('https://api.openai.com/v1/'+route,{method:'POST',headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(18000)})
if(!r.ok){
 const failure=(await r.json().catch(()=>null))?.error
 const code=r.status===429&&/exceeded your current quota|insufficient_quota|billing hard limit/i.test([failure?.type,failure?.code,failure?.message].join(' '))?'insufficient_quota':failure?.code||failure?.type
 const reason=['insufficient_quota','model_not_found','rate_limit_exceeded','invalid_api_key','billing_hard_limit_reached'].includes(code)?code:({401:'authentication',403:'permission',429:'capacity',400:'request'}[r.status]||'provider')
 throw Object.assign(new Error(),{reason,stage:route==='moderations'?'moderation':'reply'})
}
return r.json()}
let check=await ask('moderations',{model:'omni-moderation-latest',input:messages.filter(x=>x.role==='user').slice(-3).map(x=>x.content).join('\n')})
if(check.results[0].categories['self-harm']||check.results[0].categories['self-harm/intent'])return json({crisis:true})
const result=await ask('chat/completions',conversation(teachings,messages,l,focusTopic,env.LLM_MODEL))
return json(spokenReply(JSON.parse(result.choices[0].message.content),teachings,l))
}catch(e){return json({error:true,stage:e.stage,reason:e.reason||(['TimeoutError','AbortError'].includes(e.name)?'timeout':e.name==='TypeError'?'connection':'response')})}
}}
