import fs from 'node:fs'
import {html,fonts} from './page.mjs'
new Function(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('worker/index.js','const firebaseCfg='+JSON.stringify(fs.readFileSync('firebase-applet-config.json','utf8'))+';const fontFiles='+JSON.stringify(Object.fromEntries(Object.entries(fonts).map(([k,v])=>[k,fs.readFileSync(v).toString('base64')])))+';const melody='+JSON.stringify(fs.readFileSync('flute.mp3').toString('base64'))+';const teachings='+JSON.stringify(Object.fromEntries(JSON.parse(fs.readFileSync('verses.json','utf8')).map(v=>[v[0],v.slice(3,6)])))+';const html='+JSON.stringify(html)+';\n'+fs.readFileSync('worker/sakha.mjs','utf8')+'\n'+fs.readFileSync('worker/guide.js','utf8'))
