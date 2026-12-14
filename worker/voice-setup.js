const voiceObject='private/elevenlabs-v1'
const utf8=new TextEncoder()
const storageReady=env=>Boolean(env.VOICE_STORE&&env.VOICE_WRAP_KEY&&env.ELEVENLABS_VOICE_ID)
async function voiceCipher(env){
 const raw=Uint8Array.from(atob(env.VOICE_WRAP_KEY),c=>c.charCodeAt(0))
 return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
}
async function readVoiceKey(env){
 if(env.ELEVENLABS_API_KEY)return env.ELEVENLABS_API_KEY
 if(!storageReady(env))return ''
 const object=await env.VOICE_STORE.get(voiceObject)
 if(!object)return ''
 const bytes=new Uint8Array(await object.arrayBuffer())
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},await voiceCipher(env),bytes.slice(12))
 return new TextDecoder().decode(plain)
}
async function elevenSpeech(key,voice,input,model){
 const model_id=['eleven_multilingual_v2','eleven_v3','eleven_flash_v2_5'].includes(model)?model:'eleven_v4'
 const v4=model_id==='eleven_v4'
 return fetch('https://api.elevenlabs.io/v1/'+(v4?'text-to-dialogue':'text-to-speech/'+encodeURIComponent(voice))+'?output_format=mp3_44100_128',{
 method:'POST',redirect:'error',headers:{'xi-api-key':key,'Content-Type':'application/json',Accept:'audio/mpeg'},
 body:JSON.stringify(v4?{model_id,inputs:[{text:input,voice_id:voice}]}:{text:input,model_id}),
 signal:AbortSignal.timeout(25000)})
}
async function connectVoice(req,env){
 const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; media-src blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"}
 const status=n=>new Response(null,{status:n,headers})
 if(req.method==='GET')return new Response(voiceSetupPage,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
 if(req.method!=='POST'||req.headers.get('Origin')!==new URL(req.url).origin||req.headers.get('Content-Type')!=='application/json')return status(403)
 try{
  const token=req.headers.get('X-Voice-Setup')||''
  if(!/^[a-f0-9]{64}$/.test(token))return status(403)
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(token))),b=>b.toString(16).padStart(2,'0')).join('')
  if(hash!==env.VOICE_SETUP_HASH)return status(403)
  if(!storageReady(env))return status(503)
  if(env.ELEVENLABS_API_KEY||await env.VOICE_STORE.head(voiceObject))return status(409)
  const {key,check}=await req.json()
  if(check===true)return status(204)
  if(typeof key!=='string'||!/^\S{20,256}$/.test(key))return status(400)
  const sample=await elevenSpeech(key,env.ELEVENLABS_VOICE_ID,'राधे राधे।','eleven_v4')
  if(!sample.ok)return status([401,403,404,422,429].includes(sample.status)?422:502)
  if(!sample.headers.get('content-type')?.startsWith('audio/'))return status(502)
  const mp3=await sample.arrayBuffer()
  if(!mp3.byteLength)return status(502)
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},await voiceCipher(env),utf8.encode(key))
  const bytes=new Uint8Array(12+sealed.byteLength)
  bytes.set(iv);bytes.set(new Uint8Array(sealed),12)
  const saved=await env.VOICE_STORE.put(voiceObject,bytes,{onlyIf:{etagDoesNotMatch:'*'}})
  if(!saved)return status(409)
  return new Response(mp3,{headers:{...headers,'Content-Type':'audio/mpeg'}})
 }catch{return status(503)}
}
