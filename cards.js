const scriptureURL='sanskritdocuments.org/doc_giitaa/bhagvadnew.html'
let seed=Math.floor(Math.random()*2147483646)+1
try{seed=Number(localStorage.sakhaDaySeed)||seed;localStorage.sakhaDaySeed=seed}catch{}
function cardFor(date,user){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
 const step=1+Math.floor(user/31)%30
 return {v:verses[(day*step+user)%31],theme:(day+user)%5,day}
}
let square=false,outputFile,cardRun=0,currentDay=-1
function drawCard(canvas,info,lang,isSquare){
 const h=isSquare?1080:1920,x=540,v=info.v
 canvas.width=1080;canvas.height=h
 const c=canvas.getContext('2d')
 const [sky,mid,sun]=[['#101634','#49437b','#ffb85d'],['#0b2238','#225c68','#ffcd7f'],['#2b1637','#733e62','#ffa676'],['#111333','#3b508a','#ffca7f'],['#201947','#584781','#ffb970']][info.theme]
 const bg=c.createLinearGradient(0,0,0,h)
 bg.addColorStop(0,sky);bg.addColorStop(.54,sky);bg.addColorStop(.84,mid);bg.addColorStop(1,sky)
 c.fillStyle=bg;c.fillRect(0,0,1080,h)
 function disc(a,b,r,color){c.fillStyle=color;c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fill()}
 function line(a,b,d,e,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}
 for(let i=0;i<120;i++){
 let a=(i*107+info.day)%1080,b=(i*i*53+info.day)%h
 if(a<85||a>995||b>h*.68||b<h*.15)disc(a,b,1+i%3*.65,'#fff1bd77')
 }
 const base=h-(isSquare?105:260),cx=[540,375,702,440,612][info.theme],r=isSquare?107:176
 let aura=c.createRadialGradient(cx,base,0,cx,base,r*2.5)
 aura.addColorStop(0,'#ffc571aa');aura.addColorStop(1,'#ffbe7300')
 disc(cx,base,r*2.5,aura)
 for(const scale of [1.16,1.31,1.6]){c.beginPath();c.arc(cx,base,r*scale,0,Math.PI*2);c.lineWidth=2;c.strokeStyle='#ffdc9a55';c.stroke()}
 disc(cx,base,r,sun)
 for(let k=0;k<3;k++){
 c.beginPath();c.moveTo(0,h)
 for(let a=0;a<=1080;a+=3){
 const side=Math.abs(a-cx)/640
 c.lineTo(a,base+(k-1)*r*.26-side*r*(1.2-k*.12+.17*Math.sin(a/58+info.theme+k*7)+.07*Math.cos(a/27+k)))
 }
 c.lineTo(1080,h);c.closePath();c.fillStyle=[mid,sky+'c9',sky][k];c.fill()
 }
 c.fillStyle=sky;c.fillRect(0,base,1080,h-base)
 for(let i=0;i<(isSquare?7:12);i++){let w=r*.6/(1+i*.16),a=cx+Math.sin(i*23)*17;line(a-w,base+i*5,a+w,base+i*5,sun+'99',3)}
 c.textAlign='center';c.textBaseline='middle'
 const type=(size,dev=false)=>c.font=size+'px '+(dev?'SakhaDev':'SakhaLatin')
 function label(t,y,n,color,dev=false){
 type(n,dev);while(c.measureText(t).width>906&&n>21)type(--n,dev)
 c.fillStyle=color;c.fillText(t,x,y)
 }
 const top=isSquare?93:266
 label('Sakha',top,isSquare?48:62,'#fff4dc')
 const sep=top+(isSquare?65:98)
 line(368,sep,518,sep,sun);line(562,sep,712,sep,sun)
 c.save();c.translate(x,sep);c.rotate(Math.PI/4);c.fillStyle=sun;c.fillRect(-8,-8,16,16);c.restore()
 let size=isSquare?62:79,lines=[]
 do{
  type(size,lang===1);lines=['']
  for(const word of v[3+lang].split(' ')){
   let a=(lines.at(-1)+' '+word).trim()
   if(c.measureText(a).width>874)lines.push(word);else lines[lines.length-1]=a
  }
  if(lines.length<=(isSquare?4:5))break
  size-=2
 }while(size>36)
 let center=isSquare?350:667
 lines.forEach((t,i)=>label(t,center+(i-(lines.length-1)/2)*size*1.34,size,'#fff6e5',lang===1))
 let sy=isSquare?617:1072
 label(v[1],sy,isSquare?39:44,'#ffe5af',true)
 label(v[2],sy+(isSquare?60:76),isSquare?39:44,'#ffe5af',true)
 label('Bhagavad Gita · '+v[0],sy+(isSquare?133:167),isSquare?33:38,'#fff6e5')
 label(scriptureURL,h-(isSquare?40:162),29,'#fff2dd')
}
function cardScreen(){
 return '<h1>'+(selectedVerse===null?'Today’s card':'Saved verse')+'</h1><div class=formats>'+['Story · 9:16','Square · 1:1'].map((t,i)=>'<button aria-pressed="'+(square===!!i)+'" onclick="square='+!!i+';render()">'+t+'</button>').join('')+'</div><img id=previewImage alt="Daily Bhagavad Gita card" hidden><div id=cardStatus role=status>Preparing image…</div><div id=actions hidden>'+btn('Share image','shareDaily()')+'<div class=saveLinks><a id=downloadCard>Save image</a><a id=wa target=_blank rel=noopener>WhatsApp text</a></div><p class=note>For WhatsApp Status or Facebook Stories, choose Story. Save the image and add it from your gallery if the destination is missing.</p></div>'+(s===9?btn('Go home · Hear your welcome','finishWelcome()')+voicePanel():btn('Go home','go(11)',''))
}
let previewURL
async function prepareDaily(){
 const token=++cardRun
 outputFile=null
 const el=id=>document.getElementById(id)
 try{
 await Promise.all(['SakhaDev','SakhaLatin'].map(f=>document.fonts.load('48px '+f).then(a=>{if(!a.length)throw Error()})))
 if(token!==cardRun)return
 const canvas=document.createElement('canvas'),info=cardFor(new Date(),seed)
 if(selectedVerse!==null)info.v=verses[selectedVerse]
 drawCard(canvas,info,l,square)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob||token!==cardRun)return
 const name='Sakha-'+info.v[0]+'-'+(square?'square':'story')+'.png'
 if(previewURL)URL.revokeObjectURL(previewURL)
 previewURL=URL.createObjectURL(blob)
 el('previewImage').src=previewURL;el('previewImage').hidden=false
 el('previewImage').alt=info.v[3+l]+' · Bhagavad Gita '+info.v[0]
 el('downloadCard').href=previewURL;el('downloadCard').download=name
 el('wa').href='https://wa.me/?text='+encodeURIComponent([info.v[1],info.v[2],'Bhagavad Gita '+info.v[0],info.v[3+l],'Sakha'].join('\n'))
 if(typeof File!=='undefined')outputFile=new File([blob],name,{type:'image/png'})
 el('actions').hidden=false;el('cardStatus').textContent=''
 }catch{if(token===cardRun)el('cardStatus').innerHTML='Couldn’t prepare the card. '+btn('Try again','prepareDaily()')}
}
async function shareDaily(){
 try{
 if(outputFile&&navigator.canShare?.({files:[outputFile]})){await navigator.share({files:[outputFile]});return}
 }catch(e){if(e.name==='AbortError')return}
 document.getElementById('downloadCard').click()
 document.getElementById('cardStatus').textContent='Open your saved image in WhatsApp or Facebook.'
}
