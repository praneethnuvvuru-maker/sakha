import {html,fonts} from './page.mjs'
import http from 'node:http'
import fs from 'node:fs'
http.createServer((req,res)=>{if(Object.hasOwn(fonts,req.url))return res.end(fs.readFileSync(fonts[req.url]));if(req.url==='/flute.mp3'){res.setHeader('Content-Type','audio/mpeg');return res.end(fs.readFileSync('flute.mp3'))}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)}).listen(Number(process.argv[process.argv.indexOf('--port')+1]||3000),'127.0.0.1')
