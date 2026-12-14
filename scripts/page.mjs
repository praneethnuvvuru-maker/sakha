import fs from 'node:fs'
const read=name=>fs.readFileSync(name,'utf8')
export const html=read('index.html').replace('/*DAILY_MODULE*/',()=> 'const gitaText='+read('gita.json')+';const verses='+read('verses.json')+';\n'+read('cards.js'))
export const fonts={'/birds.webp':'birds.webp','/opening.mp3':'opening.mp3','/ui.ttf':'DMSans_400Regular.ttf','/ui-bold.ttf':'DMSans_700Bold.ttf','/hi.ttf':'NotoSansDevanagari-Regular.ttf','/hi-bold.ttf':'NotoSansDevanagari-Bold.ttf','/dev.ttf':'NotoSerifDevanagari.ttf','/latin.ttf':'NotoSerif.ttf','/fonts-license.txt':'FONT-LICENSE.txt'}
