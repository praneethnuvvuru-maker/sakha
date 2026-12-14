const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs')
GlobalFonts.registerFromPath('NotoSerif.ttf','SakhaLatin')
GlobalFonts.registerFromPath('NotoSerifDevanagari.ttf','SakhaDev')
const vs=require('../verses.json'),draw=new Function(fs.readFileSync('cards.js','utf8')+';return drawCard')()
for(let i=0;i<6;i++){
const c=createCanvas(1,1)
draw(c,{day:20260,v:vs[[2,3,8,11,14,18][i]],theme:i%5},i%3,i>=3)
fs.writeFileSync('/tmp/card'+i+'.png',c.toBuffer('image/png'))
}
const assert=require('node:assert/strict')
let tested=0
for(const [i,v] of vs.entries())for(let lang=0;lang<3;lang++)for(let square of [false,true]){
 const c=createCanvas(1,1),ctx=c.getContext('2d'),drawText=ctx.fillText.bind(ctx)
 let lines=[]
 ctx.fillText=(text,x,y)=>{const width=ctx.measureText(text).width;assert(width<910&&y>0&&y<c.height);assert(text.length>0);lines.push(text);drawText(text,x,y)}
 draw(c,{day:21000+i,v,theme:i%5},lang,square)
 assert.equal(c.width,1080);assert.equal(c.height,square?1080:1920)
 assert(lines.includes(v[1])&&lines.includes(v[2])&&lines.join(' ').includes(v[lang+3]))
 assert(lines.includes('Sakha')&&lines.includes('Bhagavad Gita · '+v[0]))
 assert(!lines.some(line=>/https?:|www[.]|[.](org|com|site)\b/i.test(line)))
 tested++
}
console.log(tested,'renders checked')
