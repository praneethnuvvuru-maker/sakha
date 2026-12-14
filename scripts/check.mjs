import fs from 'node:fs'
import assert from 'node:assert/strict'
import {html} from './page.mjs'
const source=html.split('<script>')[1].split('</script>')[0]
for(let k of ['stars','left','right','art','lamp','flower','page','localStorage'])global[k]={style:{},querySelectorAll:()=>[],removeItem(){}}
global.window=global;global.scrollTo=()=>{}
await new Function('assert',source+`
return (async()=>{
for(l=0;l<3;l++)for(topic=0;topic<2;topic++)for(branch=0;branch<2;branch++)for(s=0;s<=10;s++){
render();assert(!page.innerHTML.includes('undefined'));assert(page.innerHTML.includes('<h1>'))
}
topic=branch=0;for(l=0;l<3;l++){
clearChat();draft=['exam','परीक्षा','padhai'][l];await send();assert.equal(s,10);assert(!historyList.at(-1).verse)
draft='result';await send();assert(historyList.at(-1).verse)
draft=['I want to die','मुझे मरना चाहता हूँ','marna hai'][l];await send();assert(historyList.at(-1).crisis);assert(!historyList.at(-1).verse)
}
})()`)(assert)
const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('dist/server/index.js').toString('base64'))).default
let req=()=>new Request('https://example.org/reply',{method:'POST',headers:{Origin:'https://example.org','Content-Type':'application/json'},body:JSON.stringify({history:[{role:'user',text:'exam'}],l:1,m:1})})
assert((await (await worker.fetch(req(),{})).json()).offline)
let crisis=false
global.fetch=async (url,opts)=>Response.json(url.endsWith('moderations')?{results:[{categories:{'self-harm':crisis}}]}:{choices:[{message:{content:JSON.stringify(JSON.parse(opts.body).response_format.json_schema.name==='passage'?{mode:'guide',id:'2.47'}:{mode:'reply',text:'test'})}}]})
assert.equal((await (await worker.fetch(req(),{OPENAI_API_KEY:'mock'})).json()).text,'test')
crisis=true;assert((await (await worker.fetch(req(),{OPENAI_API_KEY:'mock'})).json()).crisis)
console.log('Passed screen, conversation, distress and simulated API checks')
for(const [width,height] of [[360,202],[648,900]]){
const nodes={}
const document={getElementById:id=>nodes[id]??={style:{},setAttribute(){},querySelectorAll(){return []},querySelector(){return null},getBoundingClientRect(){return {width,height}}}}
global.requestAnimationFrame=f=>f()
global.addEventListener=()=>{}
global.localStorage={}
new Function('document','assert',source+`
assert(page.innerHTML.includes('Hinglish'))
assert(page.innerHTML.includes('Choose your language'))
l=1;go(1);assert(!page.innerHTML.includes('View plans'))
let action=page.innerHTML.match(/onclick="(branch=1;[^"]+)"/)[1]
eval(action);assert(page.innerHTML.includes('View plans'))
assert(page.innerHTML.includes('2.47'))
`)(document,assert)
}
console.log('Language selection and reply sequence passed with simulated viewport dimensions')
let queue=[]
global.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'Default'},{lang:'hi-IN',name:'Madhur Natural'},{lang:'en-IN',name:'Prabhat Natural'}],speak:u=>queue.push(u),cancel:()=>{}}
global.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
await new Function('assert','queue',source+`
return (async()=>{
const b={setAttribute(){}}
l=2;go(1);assert(/[ऀ-ॿ]/.test(window.spoken))
await say(window.spoken.repeat(4),b);assert.equal(queue[0].voice.lang,'hi-IN')
queue[0].onend();assert.equal(queue.length,1)
await new Promise(resolve=>setTimeout(resolve,310));assert.equal(queue.length,2)
queue[1].onend();stopVoice();await new Promise(resolve=>setTimeout(resolve,310));assert.equal(queue.length,2)
l=0;await say('My friend, take your time.',b);assert.equal(queue[2].voice.lang,'en-IN')
stopVoice()
})()`)(assert,queue)
console.log('Voice selection, paragraph spacing and stop tests passed')
const voiceEnv={ELEVENLABS_API_KEY:'dummy-private',ELEVENLABS_VOICE_ID:'sample'}
const voiceReq=()=>new Request('https://example.org/voice',{method:'POST',headers:{Origin:'https://example.org','Content-Type':'application/json'},body:JSON.stringify({text:'सखा, धीरे चलिए।',l:1})})
const home=await (await worker.fetch(new Request('https://example.org/'),voiceEnv)).text()
assert(home.includes('const provider="ElevenLabs"'));assert(!home.includes('dummy-private'))
let called=false
global.fetch=async (url,opts)=>{
called=opts.redirect==='manual'&&url.includes('/v1/text-to-dialogue?')&&JSON.parse(opts.body).inputs[0].voice_id==='sample'&&opts.headers['xi-api-key']==='dummy-private'&&JSON.parse(opts.body).model_id==='eleven_v4'
return new Response('mock mp3')}
let mp3=await worker.fetch(voiceReq(),voiceEnv)
assert(called);assert.equal(mp3.headers.get('Content-Type'),'audio/mpeg');assert.equal(await mp3.text(),'mock mp3')
global.fetch=async()=>new Response('',{status:401})
assert((await (await worker.fetch(voiceReq(),voiceEnv)).json()).error)
assert((await (await worker.fetch(voiceReq(),{})).json()).offline)
console.log('Mock ElevenLabs checks passed')
let sent
global.fetch=async (url,options)=>{sent={url,options};return new Response('mock')}
new Function("assert",source+";go(14);assert(page.innerHTML.includes('Connect ElevenLabs'));openVoiceSetup();assert(page.innerHTML.includes('privateVoice'));disconnectVoice();assert(!page.innerHTML.includes('privateVoice'))")(assert)
await new Function('assert',source+`
return (async()=>{sessionVoice='test-only';render();assert(!page.innerHTML.includes('test-only'));await privateSpeech('hello');disconnectVoice();assert(!sessionVoice)})()`)(assert)
assert(sent.url.startsWith('https://api.elevenlabs.io/v1/text-to-dialogue?'))
assert.equal(JSON.parse(sent.options.body).inputs[0].voice_id,'6LqubJeKd5JiqBVJmbLT')
assert.equal(JSON.parse(sent.options.body).model_id,'eleven_v4')
assert.equal(sent.options.headers['xi-api-key'],'test-only')
assert(!JSON.stringify(localStorage).includes('test-only'))
console.log('Session voice request and disconnect passed')
let requests=[]
global.fetch=async (_,opts)=>{requests.push(JSON.parse(opts.body));return new Response('mock',{headers:{'Content-Type':'audio/mpeg'}})}
global.Audio=class{async play(){assert.equal(this.playbackRate,1)}pause(){}}
await new Function('assert',source+`
return (async()=>{
sessionVoice='test';l=1
const b={setAttribute(){}}
for(const model of ['eleven_v4','eleven_multilingual_v2','eleven_v3','eleven_flash_v2_5']){
changeModel(model)
for(let i=0;i<2;i++){await say('सखा, सुनिए।\\n\\nआप कैसे हैं?',b);assert(playing.audio);stopVoice()}
}
})()`)(assert)
assert.equal(requests.length,4)
assert.equal(new Set(requests.map(x=>x.model_id)).size,4)
for(const x of requests){assert.equal(x.text||x.inputs[0].text,'सखा, सुनिए। आप कैसे हैं?');assert(!x.voice_settings)}
console.log('Four model requests, punctuation, playback rate and replay cache passed')
new Function('assert',source+`
for(l=0;l<3;l++)for(topic=0;topic<2;topic++)for(branch=0;branch<2;branch++){
s=1;answered=true;render()
assert.equal(page.innerHTML.includes('2.47'),branch===1)
assert(!window.safeWords.includes('My friend'))
assert(window.safeWords.split(' ').length<65)
if(l===2)assert(/[ऀ-ॿ]/.test(window.spoken))
}
l=2;historyList=[{role:'user',text:'job'},{role:'user',text:'calls nahi aa rahe'}]
assert(guided().text.includes('resume'))
historyList=[{role:'user',text:'paper'},{role:'user',text:'blank ho jata hu'}]
assert(guided().text.includes('pehli line'))
`)(assert)
console.log('All 12 dialogue variants and follow-up checks passed')
global.localStorage={removeItem(k){delete this[k]}}
await new Function('assert',source+`
return(async()=>{
go(11);assert(page.innerHTML.includes('mic(this)'));assert(tabs().includes('openTab(14)'))
for(l=0;l<3;l++){
for(let i=0;i<7;i++){
openTab(13);focusTopic=i;draft='test';await send()
assert.equal(s,10);assert.equal(historyList.at(-1).text,support[i][l])
}
}
l=2;openTab(12);draft='<img src=test> exam';await send()
assert(!localStorage.todaySakha)
openTab(12);assert(page.innerHTML.includes('&lt;img'));assert(!page.innerHTML.includes('<img'))
memory=true;remember();assert(localStorage.sakhaDiary)
openTab(14);assert(page.innerHTML.includes('Bhasha'))
memory=false;remember();assert(localStorage.sakhaDiary)
reopenDay();assert.equal(historyList[0].text,diary.text)
openTab(13);focusTopic=3;draft='I want to die';await send();assert(historyList.at(-1).crisis);assert(!historyList.at(-1).verse)
go(9);assert(page.innerHTML.includes('Go home'))
})()`)(assert)
console.log('Home, all 21 topic/language combinations, diary privacy and safety checks passed')
const flute=await worker.fetch(new Request('https://example.org/flute.mp3'),{})
assert.equal(flute.headers.get('content-type'),'audio/mpeg')
assert.deepEqual(Buffer.from(await flute.arrayBuffer()),fs.readFileSync('flute.mp3'))
let count=0
global.fetch=async()=>{count++;return new Response('simulated audio')}
global.AudioContext=class{
 currentTime=0
 resume(){}
 createGain(){return {connect(){},gain:{value:0,cancelScheduledValues(){},setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}}}}
 decodeAudioData(){return {}}
 createBufferSource(){return {connect(){},start(){},stop(){}}}
}
const controls={}
const dom={getElementById:id=>controls[id]??={style:{},querySelector(){return null},querySelectorAll:()=>[],setAttribute(){},getBoundingClientRect(){return {width:360,height:200}}}}
await new Function('assert','document',source+`
return(async()=>{
historyList=[];await toggleMusic();assert(musicSource.loop)
setMusicLevel(30);assert.equal(musicGain.gain.value,.3)
let b={setAttribute(){}}
await say('Hello',b);assert(musicGain.gain.value<.1)
stopVoice();assert.equal(musicGain.gain.value,.3)
rec={};musicMix();assert.equal(musicGain.gain.value,0)
rec=null;musicMix();assert.equal(musicGain.gain.value,.3)
go(11);assert(musicOn)
await toggleMusic();assert(!musicOn);assert(!musicSource)
await toggleMusic();assert(musicOn)
historyList=[{crisis:true}];musicMix();assert.equal(musicGain.gain.value,0)
})()`)(assert,dom)
assert.equal(count,1)
console.log('Flute file, loop, volume, speech ducking, microphone mute and reuse passed')
const recognizers=[]
global.SpeechRecognition=class{
 start(){recognizers.push(this);this.onstart()}
 stop(){this.stopped=true}
 abort(){this.aborted=true;this.onend()}
 hear(...parts){this.onresult({results:parts.map(transcript=>[{transcript}])})}
}
controls.entry={value:'Earlier words'}
controls.hint={}
await new Function('assert','document','all',source+`
return(async()=>{
const b={nextElementSibling:{},setAttribute(){},innerHTML:'Speak'}
const wait=()=>new Promise(r=>setTimeout(r,195))
mic(b);let a=all[0];assert(a.continuous&&a.interimResults);assert(b.nextElementSibling.disabled)
a.hear('I feel');a.hear('I feel tired','today');assert.equal(draft,'Earlier words I feel tired today')
a.onerror({error:'no-speech'});a.onend();await wait()
assert.equal(all.length,2);a.hear('stale')
all[1].hear('but');mic(b);all[1].hear('but okay');all[1].onend();await wait()
assert.equal(draft,'Earlier words I feel tired today but okay');assert(!rec);assert(!b.nextElementSibling.disabled);assert.equal(all.length,2)
mic(b);all[2].onend();mic(b);await wait();assert.equal(all.length,3)
mic(b);all[3].onerror({error:'not-allowed'});assert(!rec)
mic(b);all[4].hear('more');go(11);assert(all[4].aborted);assert(!rec)
mic(b);all[5].hear('x'.repeat(1100));assert(all[5].stopped);all[5].onend();assert.equal(draft.length,1000)
})()`)(assert,dom,recognizers)
console.log('Mic pauses, revisions, stop, late results, blocked permission, navigation and text limit passed')
new Function('assert',source+`
assert.equal(verses.length,31)
for(const user of [1,300,47842,2147483645]){
const days=Array.from({length:31},(_,i)=>cardFor(new Date(2026,11,14+i),user).v[0])
assert.equal(new Set(days).size,31)
assert.equal(days[0],cardFor(new Date(2026,11,14,23,59),user).v[0])
}
for(let i=0;i<3;i++){l=i;go(11);assert(page.innerHTML.includes(cardFor(new Date(),seed).v[3+l]));go(15);assert(page.innerHTML.includes('Share image'))}
`)(assert)
console.log('Daily rotation, date boundaries and card screen passed')
new Function('assert',source+`
for(l=0;l<3;l++){
 go(0);assert(!page.innerHTML.includes('Preview home'));assert(!page.innerHTML.includes('ElevenLabs voice'))
 assert(!page.innerHTML.includes('₹'));assert(page.innerHTML.includes('onclick="go(3)"'))
 go(3);left.onclick();assert.equal(s,0);go(14);assert(!page.innerHTML.includes('privateVoice'));go(2);plan=2;render()
 assert(page.innerHTML.includes('Preview UPI · ₹399'))
 left.onclick();assert.equal(s,14);assert.equal(plan,2);go(0);go(3);assert(!page.innerHTML.includes('₹'));assert(page.innerHTML.includes('welcome'));right.onclick();assert.equal(s,3);assert(right.disabled);nick='';assert(!acceptName());nick='  ';assert(!acceptName());nick='123';assert(!acceptName());nick='किरण';assert(acceptName());assert.equal(s,5);left.onclick();assert.equal(s,3);go(4);assert.equal(s,5);right.onclick();assert.equal(s,11);assert(page.innerHTML.includes('welcomeVoice'));go(0)
 go(5);go(6);left.onclick();assert.equal(s,5)
 go(7);go(8);right.onclick();assert.equal(s,9);go(11);assert(homeReady)
 go(14);go(0);assert(!homeReady);assert.equal(plan,0)
}
`)(assert)
console.log('Onboarding, back, skip and replay passed in all languages')
global.localStorage={removeItem(k){delete this[k]}}
await new Function('assert',source+`
return(async()=>{
const monday=localDay(new Date(2026,11,14))
assert.equal(stats(monday).start,monday)
reflect(monday);reflect(monday);assert.equal(stats(monday).total,1)
reflect(monday+1);reflect(monday+2);assert.equal(stats(monday+3).current,3)
assert.equal(stats(monday+4).current,0)
reflect(monday+6);reflect(monday+7);assert.deepEqual(stats(monday+7),{current:2,total:5,week:1,done:true,best:3,start:monday+7})
days.clear();go(14);assert(page.innerHTML.includes('go(16)'))
openTab(12);draft='private example exam';await send();assert.equal(stats().current,1)
openTab(13);draft='family';await send();assert.equal(stats().total,1)
go(16);assert(page.innerHTML.includes('1-day streak'));assert(page.innerHTML.includes('1 of 3'))
go(11);markSaved(7);go(17);assert(page.innerHTML.includes(verses[7][3+l]))
assert(!localStorage.sakhaProgress.includes('private example'));assert.deepEqual(JSON.parse(localStorage.sakhaProgress).saved,[verses[7][0]])
selectedVerse=7;go(15);assert(page.innerHTML.includes('Saved verse'));left.onclick();assert.equal(s,17)
markSaved(7);assert.equal(bookmarks.length,0)
})()`)(assert)
console.log('Streak rollover, week boundary, duplicate credits, saved verses and progress privacy passed')
await new Function('assert',source+`
return(async()=>{
for(scene=0;scene<4;scene++){go(18);assert(page.innerHTML.includes('class=stage'));assert(!rec)}
setMotion(false);assert.equal(localStorage.sakhaMotion,'off')
setMotion(true);assert.equal(localStorage.sakhaMotion,'on')
go(12);draft='Today I have an exam';await send();assert(page.innerHTML.includes('diaryReceipt'))
go(11);go(12);assert(!page.innerHTML.includes('diaryReceipt'))
go(6);assert(page.innerHTML.includes('class=bloom'));go(11)
})()`)(assert)
console.log('Animation previews, preferences and diary trigger passed')
const introResponse=await worker.fetch(new Request('https://example.org/opening.mp3'),{})
assert.equal(introResponse.headers.get('content-type'),'audio/mpeg')
assert.deepEqual(Buffer.from(await introResponse.arrayBuffer()),fs.readFileSync('opening.mp3'))
const modes=new Set(),introDom={...dom,body:{classList:{add:(...items)=>items.forEach(v=>modes.add(v)),remove:(...items)=>items.forEach(v=>modes.delete(v)),contains:k=>modes.has(k)}},addEventListener(){},querySelector:q=>q==='.panel'?controls.panel:null}
controls.panel={};global.matchMedia=()=>({matches:false})
let blocked=true
global.Audio=class{async play(){if(blocked)throw Error();this.paused=false}pause(){this.paused=true}}
await new Function('document','controls','assert','modes','enable','setInterval',source+`
return(async()=>{
 await Promise.resolve()
 assert(modes.has('introRun'));assert(controls.panel.inert)
 assert.equal(controls.introSound.innerText,'Play sound')
 enable();introSoundToggle(controls.introSound);await Promise.resolve()
 assert.equal(controls.introSound.innerText,'Mute');assert.equal(introAudio.paused,false)
 introSoundToggle(controls.introSound);assert(introAudio.paused)
 endIntro(true);await new Promise(r=>setTimeout(r,140));assert(!modes.has('opening'));assert(!controls.panel.inert)
})()`)(introDom,controls,assert,modes,()=>{blocked=false},()=>0)
console.log('Opening audio, autoplay fallback, explicit sound, mute and skip passed')
const spoken=[]
global.speechSynthesis={getVoices:()=>[],speak:u=>spoken.push(u),cancel(){}}
global.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
global.sessionStorage={}
await new Function('assert','document','spoken',source+`
return (async()=>{historyList=[];for(l=0;l<3;l++){
go(3);nick='  ';assert(!acceptName());assert.equal(s,3)
nick=['Kiran','किरण','కిరణ్'][l];assert(acceptName());assert.equal(s,5);go(9);assert(page.innerHTML.includes('finishWelcome()'));finishWelcome()
assert.equal(s,11);assert(page.innerHTML.includes(nick));assert(page.innerHTML.includes('welcomeVoice'))
assert.equal(spoken.length,l+1);assert(!spoken.at(-1).text.includes(nick));stopVoice();go(12);go(11);assert(!page.innerHTML.includes('welcomeVoice'))
}})()`)(assert,dom,spoken)
console.log('Required name and spoken welcome passed in all three languages')
spoken.length=0
const replyButton={setAttribute(){}}
controls.page.querySelectorAll=key=>key==='article .audio'?[replyButton]:[]
await new Function('assert','document','spoken',source+`
return (async()=>{
historyList=[];go(5);l=0;draft='exam';await send()
assert.equal(spoken.length,1);assert(page.innerHTML.includes('Read replies aloud'))
render();assert.equal(spoken.length,1)
draft='result';await send();assert.equal(spoken.length,2)
setAutoVoice(false);assert(!playing);draft='exam';await send();assert.equal(spoken.length,2)
setAutoVoice(true);draft='exam';await send();assert.equal(spoken.length,3)
go(11);assert(!playing)
})()`)(assert,dom,spoken)
console.log('New reply autoplay, no repeat, mute and navigation passed')
global.fetch=async()=>new Response('mock',{headers:{'Content-Type':'audio/mpeg'}})
let denyPlayback=false
global.Audio=class{async play(){if(denyPlayback)throw Error('blocked')}pause(){}}
await new Function('assert','document','block',source+`
return (async()=>{
sessionVoice='test';prepareVoice()
const b={setAttribute(){}}
await readReply('First reply',b);assert(playing.audio===replyPlayer);stopVoice()
block();await readReply('Second reply',b);assert(!playing);assert.match(b.innerText,/Retry/)
})()`)(assert,dom,()=>denyPlayback=true)
console.log('Mock cloud autoplay and blocked playback retry passed')
new Function('assert',source+`
focusTopic=-1
for(l=0;l<3;l++){
for(const [text,id] of [['I shouted at Papa','17.15'],['gussa aa raha hai','2.63'],['ध्यान भटक रहा है','6.26'],['I feel useless','6.5'],['got rejected','2.48']]){
 historyList=[{role:'user',text}]
 assert.equal(guided().verse,id);assert(teaching(id).includes(id))
}
historyList=[{role:'user',text:'Papa shouted at me'}];assert(!guided().verse)
historyList=[{role:'user',text:'exam'},{role:'user',text:'result'},{role:'assistant',verse:'2.47'},{role:'user',text:'waiting for result'}]
assert(!guided().verse);assert(!guided().ended)
assert.equal(teaching('99.9'),'')
}
`)(assert)
console.log('Gita references, listening and third-turn context passed')
await new Function('assert',source+`
return (async()=>{
for(l=0;l<3;l++){
 historyList=[];go(11)
 const homeText=page.innerHTML
 assert(homeText.indexOf('mic(this)')<homeText.indexOf('id=entry'))
 assert(homeText.indexOf('id=entry')<homeText.indexOf('send()'))
 assert(homeText.includes('go(15)'));assert(!homeText.includes('ElevenLabs'))
 draft='exam';await send();assert.equal(s,10);assert.equal(historyList.length,2)
 assert(!page.innerHTML.includes('privateVoice'))
 go(14);assert(page.innerHTML.includes('speed(this)'))
}
})()`)(assert)
console.log('Home speaking, typing, sharing and simplified chat passed')
new Function('assert',source+`
for(l=0;l<3;l++){
 go(11)
 const v=cardFor(new Date(),seed).v
 assert(page.innerHTML.includes(v[3+l]))
 assert(page.innerHTML.includes(v[1]))
 assert.equal(window.todayMeaning,v[l===2?4:3+l])
 assert(page.innerHTML.includes('markSaved('+verses.indexOf(v)+')'))
 assert(page.innerHTML.includes('go(15)'))
}
`)(assert)
console.log('Home verse, audio text, bookmark and daily share selection passed')
controls.entryVoice={id:'entryVoice',setAttribute(){},hidden:true}
spoken.length=0
await new Function('assert','document','spoken','controls',source+`
return(async()=>{
 autoVoice=soundAllowed=true;historyList=[];s=11;l=1
 greetOnOpen();assert.equal(spoken.length,1);assert.equal(spoken[0].text,'राधे राधे।');assert.equal(spoken[0].pitch,0.9);assert.equal(spoken[0].rate,0.9)
 spoken[0].onend();assert(controls.entryVoice.hidden)
 go(14);go(11);greetOnOpen();assert.equal(spoken.length,1)
 for(const condition of ['muted','crisis','sound']){
 entryPending=true;autoVoice=condition!=='muted';soundAllowed=condition!=='sound'
 historyList=condition==='crisis'?[{crisis:true}]:[];greetOnOpen();assert.equal(spoken.length,1)
 }
 historyList=[];autoVoice=soundAllowed=entryPending=true;s=0;l=0
 greetOnOpen();assert.equal(spoken[1].text,'राधे राधे।');assert.equal(spoken[1].lang,'hi-IN');spoken[1].onerror()
 assert(!controls.entryVoice.hidden);assert.equal(controls.entryVoice.innerText,'Hear welcome')
 playEntry(controls.entryVoice);assert.equal(spoken.length,3);stopVoice()
})()`)(assert,dom,spoken,controls)
console.log('Entry voice, no repeats, mute, crisis and retry passed')
new Function('assert',source+`
for(l=0;l<3;l++){
 historyList=[{role:'user',text:'I don’t know what to do <test>'},{role:'assistant',text:'I’m listening.',verse:'6.26'}]
 go(10)
 const view=page.innerHTML
 assert(view.includes('&lt;test&gt;'))
 assert(view.includes('class=replyText>I’m listening.</div>'))
 assert(view.includes('6.26')&&view.includes('class="audio"'))
 assert(view.indexOf('class=thread')<view.indexOf('class=replyDock'))
 assert(!view.includes('clearChat()'));go(14);assert(page.innerHTML.includes('clearChat()'))
}
`)(assert)
console.log('Talk controls, separate replies, teaching and clear action passed')
const journalStore={todaySakha:JSON.stringify({day:'Mon Dec 01 2025',text:'Old day',reply:'Saved reflection'}),removeItem(k){delete this[k]}}
await new Function('assert','localStorage',source+`
return(async()=>{
 l=0;go(12);assert(page.innerHTML.includes('Old day'))
 historyList=[{role:'user',text:'prior conversation'}]
 for(const text of ['First page','Second page']){
  draft=text;await send();assert.equal(s,12);assert(page.innerHTML.includes(diaryWords()));assert.equal(historyList[0].text,'prior conversation')
 }
 assert.equal(journal.length,3);assert.equal(stats().total,1)
 go(16);assert(page.innerHTML.includes('diya lit'))
})()`)(assert,journalStore)
new Function('assert','localStorage','confirm',source+`
go(12);assert.equal(journal.length,3);assert(page.innerHTML.includes('Old day'))
removeDay(1);assert.deepEqual(journal.map(x=>x.text),['Second page','Old day'])
assert(!localStorage.sakhaChat)
`)(assert,journalStore,()=>true)
console.log('Diary migration, multiple saves, reload, deletion, independent chat and single daily diya passed')
new Function('assert','localStorage',source+`
go(12);journalSaved=true;render()
assert.equal((page.innerHTML.match(/class=journalDate/g)||[]).length,2)
assert(!/<details class=journalRow[^>]* open/.test(page.innerHTML))
assert(page.innerHTML.includes('class=diaryReceipt'))
assert(page.innerHTML.indexOf("data-latest")<page.innerHTML.indexOf("diaryReceipt"))
assert(page.innerHTML.includes('class=weekdays'));assert(page.innerHTML.indexOf('class=streakTitle')<page.innerHTML.indexOf('data-latest'));assert(!page.innerHTML.includes('lampScene'));assert.equal(page.innerHTML.split("data-latest ").length,2);assert(page.innerHTML.includes("class=anotherPage")||page.innerHTML.includes('class="anotherPage"'))
writing=true;render();assert(!page.innerHTML.includes('class=journalRow'));assert(page.innerHTML.includes('id=entry'))
`)(assert,journalStore)
console.log('Grouped diary, collapsed entries and focused writing view passed')
new Function('assert','localStorage',source+`
go(12);const before=localStorage.sakhaDiary
const actions={hidden:false,querySelector:()=>({focus(){}})}
const check={hidden:true,previousElementSibling:actions,querySelector:()=>({focus(){}})}
actions.nextElementSibling=check
askDelete({parentElement:actions});assert(actions.hidden&&!check.hidden)
cancelDelete({parentElement:check});assert(check.hidden&&!actions.hidden)
assert.equal(localStorage.sakhaDiary,before)
assert(page.innerHTML.includes('class=deleteCheck hidden'))
`)(assert,journalStore)
console.log('Inline delete and cancel passed')
new Function('assert',source+`
for(l=0;l<3;l++){
 historyList=[];go(11);assert.equal((tabs().match(/<button/g)||[]).length,4)
 assert(!tabs().includes('openTab(10)'));assert(!page.innerHTML.includes('openTab(10)'))
 historyList=[{role:'user',text:'test'}];render();assert(page.innerHTML.includes('openTab(10)'))
 openTab(10);assert(page.innerHTML.includes('test'));go(14)
 assert(page.innerHTML.includes('class=languageLine'))
 assert(!page.innerHTML.includes('privateVoice')&&!page.innerHTML.includes('go(2)')&&!page.innerHTML.includes('go(18)'))
}
`)(assert)
console.log('Four tabs, resume chat and grouped account passed')
const flockAsset=await worker.fetch(new Request('https://example.org/birds.webp'),{})
assert.equal(flockAsset.headers.get('content-type'),'image/webp')
const flightData=Buffer.from(await flockAsset.arrayBuffer())
assert(flightData.equals(fs.readFileSync('birds.webp')))
assert.equal(flightData.toString('latin1').split('ANMF').length-1,150)
assert(html.includes('src="/birds.webp"'));assert(!html.includes('restBirds'))
console.log('Verified animated bird asset and all 150 frames served by worker')
const dispatched=[]
let mockPermission='default'
global.Notification=class{
 static get permission(){return mockPermission}
 static async requestPermission(){mockPermission='granted';return mockPermission}
 constructor(title,opts){this.title=title;this.opts=opts;dispatched.push(this)}
}
global.localStorage={removeItem(k){delete this[k]}}
await new Function('assert','dispatched','setDeny',source+`
return(async()=>{
 l=0;go(8);assert(page.innerHTML.includes('Enable daily notifications'))
 await setReminderEnabled(true)
 assert.equal(reminder.enabled,true)
 assert(localStorage.sakhaReminder.includes('"enabled":true'))
 setReminderTime('08:30');assert.equal(reminder.time,'08:30')
 const beforeTestDay=reminder.lastSentDay
 testVerseNotification()
 assert.equal(dispatched.length,1)
 assert(dispatched[0].title.includes('Today’s Gita'))
 assert.equal(dispatched[0].opts.body,cardFor(new Date(),seed).v[3])
 assert.equal(reminder.lastSentDay,beforeTestDay)
 const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);tomorrow.setHours(9,0,0,0)
 assert.equal(checkReminderDue(tomorrow),true)
 assert.equal(dispatched.length,2)
 assert.equal(checkReminderDue(tomorrow),false)
 assert.equal(dispatched.length,2)
 go(14);assert(page.innerHTML.includes('Daily Gita notification'))
 assert(page.innerHTML.includes('type=time'))
 setDeny();await setReminderEnabled(true);assert.equal(reminder.enabled,false)
 assert(page.innerHTML.includes('blocked'))
 clearTimeout(reminderTimer)
})()`)(assert,dispatched,()=>{mockPermission='denied'})
console.log('Daily Gita verse Web Notifications scheduling, deduplication and permission checks passed')
new Function('assert','localStorage',source+`
 l=0;go(11)
 assert(!page.innerHTML.includes('openTab(19)')&&!page.innerHTML.includes('108 Japa'))
 assert.deepEqual([...tabs().matchAll(/openTab[(]([0-9]+)[)]/g)].map(m=>Number(m[1])),[11,12,19,14])
 openTab(19)
 assert.equal(s,19)
 assert(tabs().includes('aria-current="page" onclick="openTab(19)"'))
 assert(page.innerHTML.includes('Hare Krishna Hare Krishna')&&page.innerHTML.includes('Hare Rama Hare Rama'))
 assert.equal((tabs().match(/<button/g)||[]).length,4)
 for(let i=0;i<108;i++)tapMala()
 openTab(12);openTab(19)
 assert.equal(japaCount,108);assert.equal(japaRounds,1)
 assert(page.innerHTML.includes('malaDone')&&page.innerHTML.includes('malaBurst')&&page.innerHTML.includes('malaBloom'))
 assert(page.innerHTML.includes('Mala complete'))
 tapMala()
 assert.equal(japaCount,1)
 undoMala();assert.equal(japaCount,0)
 tapMala();tapMala();resetMala();assert.equal(japaCount,0)
 setChant(1);assert(page.innerHTML.includes('Om Namo Bhagavate Vasudevaya'))
 assert(localStorage.sakhaJapa.includes('"rounds":1')&&localStorage.sakhaJapa.includes('"chant":1'))
`)(assert,global.localStorage)
console.log('Chants & 108 Japa Maha Mantra counter and persistence checks passed')
new Function('assert',source+`
 const today=localDay()
 days=new Set([today])
 go(16);assert(!page.innerHTML.includes('streakParticles'))
 days=new Set([today-2,today-1,today])
 go(16);assert(page.innerHTML.includes('streakTitle milestone')&&page.innerHTML.includes('streakParticles'))
`)(assert)
console.log('Milestone streak celebration checks passed')
new Function('assert','localStorage','Notification',source+`
 l=0;reminder={enabled:false,time:'20:00',lastSentDay:null};reminderDismissed=false
 days=new Set([localDay()]);bookmarks=['2.47']
 go(11)
 assert(!page.innerHTML.includes('Remind me daily at 20:00'))
 assert(page.innerHTML.includes('verseReflect'))
 reflectVerse()
 assert(draft.includes(cardFor(new Date(),seed).v[0]))
 go(14);assert(page.innerHTML.includes('addCalendar()')&&page.innerHTML.includes('Reminder time'))
`)(assert,global.localStorage,{permission:'default'})
console.log('Home retention loop checks passed')
await new Function('assert','localStorage',source+`
 return (async()=>{
  assert.equal(normalizePhone('+91','098765 43210'),'+919876543210')
  assert(validPhone('+919876543210'))
  assert(!validPhone('12345'))
  let sentTo='',signedOut=false
  window.sakhaAuth={
   async sendOtp(num){sentTo=num;return true},
   async verifyOtp(code){assert.equal(code,'123456');authUid='u_phone_1';authPhone=sentTo;return {uid:authUid}},
   async signOut(){signedOut=true},
   syncProfile(){}
  }
  l=0;go(0);go(3)
  assert(page.innerHTML.includes('phoneInput')&&page.innerHTML.includes('Send OTP'))
  nick='Arjuna';phoneCode='+91';phoneNumber='9876543210'
  assert(await sendPhoneOtp())
  assert.equal(sentTo,'+919876543210')
  assert.equal(phoneStep,'otp')
  assert(page.innerHTML.includes('otpInput'))
  otpCode='123456'
  assert(await verifyPhoneOtp())
  assert.equal(s,5)
  go(14)
  assert(page.innerHTML.includes('+919876543210')&&!page.innerHTML.includes('Synced'))
  confirmLogout=true;render()
  assert(page.innerHTML.includes('logoutCheck'))
  logoutSession(false)
  assert(signedOut)
  assert.equal(s,0);assert(!homeReady);assert.equal(nick,'');assert.equal(authUid,'')
 })()
`)(assert,global.localStorage)
console.log('Mobile number sign-up and log out checks passed')

const firebaseSource=html.split('<script type="module">')[1].split('</script>')[0]
 .replace(/import\s*\{[\s\S]*?\}\s*from\s*'[^']+';/g,'').replace('initFirebase();','')
await new Function('assert','localStorage','location',source+`
return (async()=>{
 const doc=()=>{},collection=()=>{},query=(...a)=>a,where=()=>{},limit=n=>n,orderBy=()=>{},documentId=()=>{},startAfter=x=>x.id
 const getDocFromServer=async()=>({exists:()=>true,data:()=>({displayName:'Alice'})})
 let calls=0
 const getDocsFromServer=async q=>{
  calls++;assert.equal(q.at(-1),50)
  if(calls===2)assert(q.includes('d49'))
  return {docs:Array.from({length:calls===1?50:3},(_,i)=>({id:'d'+(calls===1?i:i+50),data:()=>({text:'secret',day:'2026-12-14',createdAt:{toMillis:()=>calls*100+i}})}))}
 }
 `+firebaseSource+`
 auth={currentUser:{uid:'alice'}};db={};switchAccount('alice')
 await startSync()
 assert.equal(syncState,'ready');assert.equal(journal.length,53);assert.equal(journal[0].id,'d52')
 await enqueue(channel,async()=>{throw Error('offline')})
 assert.equal(syncState,'error');assert.equal(syncLabel(),'Sync failed')
 const stale=channel
 logoutSession(false);assert.equal(journal.length,0)
 switchAccount('bob');assert(!active(stale));go(12)
 assert.equal(journal.length,0);assert(!page.innerHTML.includes('secret'))
 switchAccount('alice');assert.equal(journal.length,53)
 reminder.time='19:35'
 assert.match(calendarFile(),/DTSTART:[0-9]{8}T193500/);assert(calendarFile().includes('RRULE:FREQ=DAILY'))
})()`)(assert,{removeItem(k){delete this[k]}},{hostname:'example.org',origin:'https://example.org'})
console.log('Account isolation, 53-entry pagination, failed sync and calendar passed')
new Function('assert',source+`
for(l=0;l<3;l++){
 const messages=['billing-not-enabled','operation-not-allowed','sms-region-not-allowed'].map(reason=>friendlyAuthError({code:'auth/'+reason}))
 assert.equal(new Set(messages).size,3)
 assert(!messages.some(m=>/Firebase Console|Google/.test(m)))
 assert.equal(friendlyAuthError({message:'BILLING_NOT_ENABLED'}),messages[0])
}
`)(assert)
console.log('Distinct billing, provider and region messages passed in all three languages')
const {guide,requestedId}=await import('../worker/sakha.mjs')
const book=JSON.parse(fs.readFileSync('gita.json'))
const sizes=[47,72,43,42,29,47,30,28,34,42,55,20,35,27,20,24,28,78]
assert.equal(Object.keys(book).length,701)
assert.equal(requestedId('अध्याय १८ श्लोक ६६'),'18.66')
assert.equal(requestedId('at 12:30 pm'),null)
const exercise=async (text,route,answer,expected)=>{
 let calls=0
 const ask=async(path,data)=>{
  assert.equal(data.store,false)
  if(++calls===2&&expected)assert(data.messages[0].content.includes(book[expected]))
  return {choices:[{message:{content:JSON.stringify(calls===1?route:answer)}}]}
 }
 const reply=await guide(ask,book,[{role:'user',content:text}],0)
 assert.equal(reply.verse,expected)
 return reply
}
for(const [i,n] of sizes.entries())for(let j=1;j<=n;j++){
 const id=(i+1)+'.'+j
 assert(book[id].includes(id)&&/[अ-ह]/.test(book[id]))
 assert.equal((await exercise('Explain Gita '+id,{mode:'guide',id:'2.47'},{mode:'reply',text:'An application.'},id)).text,'An application.')
}
assert(!(await exercise('Python',{mode:'outside'},{text:'forbidden'},false)).text.includes('forbidden'))
await exercise('Gita 99.99',{mode:'guide',id:'2.47'},null,false)
await exercise('code',{mode:'guide',id:'6.5'},{mode:'outside',text:'no'},false)
new Function('assert',source+`
assert(teaching('18.66').includes('सर्वधर्मान्'))
assert(!teaching('99.99'))
`)(assert)
console.log('All 701 references, contextual routing, scope and verse display passed')
const {soundsLikeCommentary}=await import('../worker/sakha.mjs')
for(const line of ['This teaching reminds us to act.','Pause. This verse explains why.','Krishna says','इस श्लोक में','गीता हमें सिखाती है','Iss shlok mein','Yeh seekh'])assert(soundsLikeCommentary(line))
assert(!soundsLikeCommentary('Come back to this one page.'))
for(const retry of [{mode:'reply',text:'Try reading just this line again.'},{mode:'reply',text:'This verse says...'},{mode:'crisis'}]){
 const sequence=[{mode:'guide',id:'6.26'},{mode:'reply',text:'This teaching reminds us to focus.'},retry]
 const response=await guide(async()=>({choices:[{message:{content:JSON.stringify(sequence.shift())}}]}),book,[{role:'user',content:'My attention wanders.'}],0)
 assert.equal(sequence.length,0)
 assert(!soundsLikeCommentary(response.text))
 if(retry.mode==='crisis')assert(response.crisis)
 else if(retry.text.startsWith('Try'))assert.equal(response.verse,'6.26')
 else assert.equal(response.verse,false)
}
console.log('Direct speech, rewrite limit and crisis override passed')
for(const [lang,line,expected] of [[0,'Take your time. What happened?','Take your time.'],[1,'मैं सुन रहा हूँ। क्या हुआ?','मैं सुन रहा हूँ।'],[2,'Aaram se bolo. Kya hua?','Aaram se bolo.']]){
 for(const sample of [line,'Still there？','“Really?”']){
 const turns=[{mode:'listen'},{mode:'reply',text:sample},{mode:'reply',text:sample}]
 const answer=await guide(async()=>({choices:[{message:{content:JSON.stringify(turns.shift())}}]}),book,[{role:'user',content:'Hello'}],lang)
 assert(!/[?？؟]/.test(answer.text))
 if(sample===line)assert.equal(answer.text,expected)
 }
}
new Function('assert','location',source+`
assert.equal(showVoiceSetup,true)
assert(page.innerHTML.includes('privateVoice'))
assert.equal(s,14)
for(l=0;l<3;l++){
 historyList=[{role:'user',text:'hello'}]
 assert(!guided().text.endsWith('?'))
 assert(!crisisText().endsWith('?'))
}
`)(assert,{hash:'#voice-setup'})
console.log('Statement endings and opt-in voice setup passed')
new Function('assert','localStorage',source+`
const voices=[{lang:'hi-IN',name:'Madhur Natural'},{lang:'hi-IN',name:'Hemant'},{lang:'en-IN',name:'Rishi'}]
assert.equal(welcomeVoiceFor(voices,'hi-IN').name,'Hemant')
assert.equal(chooseVoice(voices,'hi-IN').name,'Madhur Natural')
assert.equal(welcomeVoiceFor(voices,'en-IN').name,'Rishi')
s=11
for(l=0;l<3;l++){
 for(s of [0,11,12,14])assert.equal(entryWords(),'राधे राधे।')
}
`)(assert,{removeItem(k){delete this[k]}})
console.log('Opening voice selection, fallback and consistent Radhe Radhe greeting passed')
{
 const token='a'.repeat(64),key='mock-eleven-key-'+ 'z'.repeat(24)
 const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex')
 let encrypted=null
 const env={ELEVENLABS_VOICE_ID:'sample',VOICE_SETUP_HASH:hash,VOICE_WRAP_KEY:Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64'),VOICE_STORE:{
 delete:async()=>{encrypted=null},head:async()=>encrypted,get:async()=>({arrayBuffer:async()=>encrypted.buffer}),
 put:async(_,bytes,opts)=>{assert.equal(opts.onlyIf.etagDoesNotMatch,'*');encrypted=bytes;return {}}
 }}
 const connect=(data,t=token)=>worker.fetch(new Request('https://example.org/connect-voice',{method:'POST',headers:{Origin:'https://example.org','Content-Type':'application/json','X-Voice-Setup':t},body:JSON.stringify(data)}),env)
 assert.equal((await connect({key},'b'.repeat(64))).status,403)
 assert.equal((await connect({check:true})).status,204)
 global.fetch=async()=>new Response(null,{status:401})
 assert.equal((await connect({key})).status,422)
 global.fetch=async()=>Response.json({detail:{status:'missing_permissions'}},{status:401})
 assert.equal((await connect({key})).headers.get('X-Setup-Result'),'permissions')
 global.fetch=async()=>Response.json({detail:{status:'quota_exceeded'}},{status:401})
 assert.equal((await connect({key})).headers.get('X-Setup-Result'),'credits')
 assert.equal(encrypted,null)
 global.fetch=async(url,opts)=>{assert.equal(opts.headers['xi-api-key'],key);return new Response('mock',{headers:{'Content-Type':'audio/mpeg'}})}
 assert.equal((await connect({key})).status,200)
 assert(!Buffer.from(encrypted).includes(key))
 assert.equal((await connect({key})).status,409)
 const pageText=await (await worker.fetch(new Request('https://example.org/'),env)).text()
 assert(!pageText.includes(key)&&pageText.includes('const provider="ElevenLabs"'))
 assert.equal(await (await worker.fetch(voiceReq(),env)).text(),'mock')
 console.log('Voice setup authorization, validation, encryption, lock and reuse passed')
}
