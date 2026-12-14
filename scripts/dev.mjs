import {html, fonts} from './page.mjs'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const teachings = Object.fromEntries(
  JSON.parse(fs.readFileSync('verses.json', 'utf8')).map(v => [v[0], v.slice(3,6)])
)

import {conversation,spokenReply} from '../worker/sakha.mjs'
const mimeTypes = {
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
}

function sendJson(res, data, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(data))
}

async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 1024 * 64) throw Error('Payload too large')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

function isSameOrigin(req) {
  const origin = req.headers.origin
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim()
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

const portArgIndex = process.argv.indexOf('--port')
const rawPort = portArgIndex !== -1 ? process.argv[portArgIndex + 1] : undefined
const port = Number(rawPort || process.env.PORT || 3000)
const host = '0.0.0.0'

http.createServer(async (req, res) => {
  const pathname = new URL(req.url || '/', 'http://localhost').pathname

  if (req.method === 'GET' && Object.hasOwn(fonts, pathname)) {
    const file = fonts[pathname]
    const ext = path.extname(file)
    res.writeHead(200, {
      'Content-Type': mimeTypes[ext] || 'application/octet-stream',
      'Cache-Control': 'private, max-age=86400',
    })
    return res.end(fs.readFileSync(file))
  }

  if (req.method === 'GET' && pathname === '/flute.mp3') {
    res.writeHead(200, {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'private, max-age=86400',
    })
    return res.end(fs.readFileSync('flute.mp3'))
  }

  if (req.method === 'GET' && pathname === '/firebase-applet-config.json') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    })
    return res.end(fs.readFileSync('firebase-applet-config.json'))
  }

  const eleven = Boolean(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID)
  const provider = eleven ? 'ElevenLabs' : process.env.SARVAM_API_KEY ? 'Sarvam' : ''

  if (req.method === 'GET' && pathname === '/') {
    const renderedHtml = html
      .replace('const provider=""', 'const provider=' + JSON.stringify(provider))
      .replace('const live=false', 'const live=' + Boolean(process.env.OPENAI_API_KEY))
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    return res.end(renderedHtml)
  }

  if (!['/reply', '/voice'].includes(pathname)) {
    res.writeHead(404)
    return res.end()
  }

  if (req.method !== 'POST' || !isSameOrigin(req) || !req.headers['content-type']?.startsWith('application/json')) {
    res.writeHead(403)
    return res.end()
  }

  if (pathname === '/voice') {
    if (!provider) return sendJson(res, {offline: true})
    try {
      const {text, l, model} = await readJsonBody(req)
      if (typeof text !== 'string' || !text.trim() || text.length > 1800 || text.includes('॥') || ![0, 1, 2].includes(l)) {
        throw Error()
      }
      if (eleven) {
        const input = text.replace(/(?:\+?\d[\s()-]*){10,}/g, '').trim()
        if (!input) return sendJson(res, {error: true})
        const model_id = ['eleven_multilingual_v2', 'eleven_v3', 'eleven_flash_v2_5'].includes(model) ? model : 'eleven_v4'
        const v4 = model_id === 'eleven_v4'
        const result = await fetch(
          'https://api.elevenlabs.io/v1/' + (v4 ? 'text-to-dialogue' : 'text-to-speech/' + encodeURIComponent(process.env.ELEVENLABS_VOICE_ID)) + '?output_format=mp3_44100_128',
          {
            method: 'POST',
            headers: {'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg'},
            body: JSON.stringify(v4 ? {model_id, inputs: [{text: input, voice_id: process.env.ELEVENLABS_VOICE_ID}]} : {text: input, model_id}),
            signal: AbortSignal.timeout(25000),
          }
        )
        if (!result.ok) return sendJson(res, {error: true})
        const buffer = Buffer.from(await result.arrayBuffer())
        res.writeHead(200, {'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store'})
        return res.end(buffer)
      }
      const result = await fetch('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        headers: {'api-subscription-key': process.env.SARVAM_API_KEY, 'Content-Type': 'application/json'},
        body: JSON.stringify({
          model: 'bulbul:v4-flash',
          language_code: l ? 'hi-IN' : 'en-IN',
          speaker: l ? 'shubh_hi_devotional' : process.env.SARVAM_EN_VOICE || 'shubh_hi_devotional',
          text: text.replace(/(?:\+?\d[\s()-]*){10,}/g, ''),
          pace: 0.93,
          temperature: 0.45,
          output_audio_codec: 'wav',
        }),
        signal: AbortSignal.timeout(15000),
      })
      if (!result.ok) throw Error()
      const {audios} = await result.json()
      return sendJson(res, {audio: audios[0]})
    } catch {
      return sendJson(res, {error: true})
    }
  }

  if (!process.env.OPENAI_API_KEY) return sendJson(res, {offline: true})
  try {
    const {history, l, focusTopic} = await readJsonBody(req)
    if (!Array.isArray(history) || !history.length || history.length > 8 || ![0, 1, 2].includes(l)) {
      throw Error()
    }
    const messages = history.map(({role, text}) => {
      if (!['assistant', 'user'].includes(role) || typeof text !== 'string' || text.length > 1500) throw Error()
      return {role, content: text.replace(/(?:\+?\d[\s()-]*){10,}/g, '[phone]')}
    })
    const ask = async (route, data) => {
      const r = await fetch('https://api.openai.com/v1/' + route, {
        method: 'POST',
        headers: {Authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json'},
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(18000),
      })
      if (!r.ok) throw Error()
      return r.json()
    }
    const check = await ask('moderations', {
      model: 'omni-moderation-latest',
      input: messages.filter(x => x.role === 'user').slice(-3).map(x => x.content).join('\n'),
    })
    if (check.results[0].categories['self-harm'] || check.results[0].categories['self-harm/intent']) {
      return sendJson(res, {crisis: true})
    }
    const result = await ask('chat/completions',conversation(teachings,messages,l,focusTopic,process.env.LLM_MODEL))
    return sendJson(res,spokenReply(JSON.parse(result.choices[0].message.content),teachings,l))
  } catch {
    return sendJson(res, {error: true})
  }
}).listen(port, host, () => {
  console.log(`Sakha listening on http://${host}:${port}`)
})

