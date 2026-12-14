// Passerelle de test imitant Supabase : /rest/v1 -> PostgREST, /auth/v1 -> comptes en mémoire.
import http from 'node:http'
import { createHmac, randomUUID } from 'node:crypto'
import { WebSocketServer } from 'ws'
const SECRET = 'un-secret-de-test-tres-long-pour-hs256-0123456789'
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url')
export const jwt = (claims) => { const h = b64({ alg: 'HS256', typ: 'JWT' }), p = b64(claims); return `${h}.${p}.${createHmac('sha256', SECRET).update(`${h}.${p}`).digest('base64url')}` }
const comptes = new Map() // email -> {id, password, data}
const jetons = new Map() // refresh -> email
const session = (email) => {
  const u = comptes.get(email)
  const exp = Math.floor(Date.now() / 1000) + 3600
  const access_token = jwt({ sub: u.id, email, role: 'authenticated', aud: 'authenticated', exp, user_metadata: u.data })
  const refresh_token = randomUUID(); jetons.set(refresh_token, email)
  return { access_token, refresh_token, token_type: 'bearer', expires_in: 3600, expires_at: exp, user: utilisateur(email) }
}
const utilisateur = (email) => { const u = comptes.get(email); return { id: u.id, aud: 'authenticated', role: 'authenticated', email, user_metadata: u.data, app_metadata: {}, created_at: new Date().toISOString() } }
const corps = (req) => new Promise((r) => { let d = ''; req.on('data', (c) => (d += c)); req.on('end', () => r(d)) })
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' }
const serveur = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end() }
  const u = new URL(req.url, 'http://x')
  if (u.pathname.startsWith('/rest/v1')) {
    const body = await corps(req)
    const h = { ...req.headers }; delete h.host
    const r = await fetch(`http://127.0.0.1:3000${u.pathname.slice(8)}${u.search}`, { method: req.method, headers: h, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body })
    const t = Buffer.from(await r.arrayBuffer())
    const rh = { ...cors }; r.headers.forEach((v, k) => { if (!['content-encoding', 'transfer-encoding', 'content-length'].includes(k)) rh[k] = v })
    res.writeHead(r.status, rh); return res.end(t)
  }
  if (u.pathname.startsWith('/auth/v1')) {
    const j = JSON.parse((await corps(req)) || '{}')
    const envoyer = (code, o) => { res.writeHead(code, { ...cors, 'content-type': 'application/json' }); res.end(JSON.stringify(o)) }
    const p = u.pathname.slice(8)
    if (p === '/signup') {
      const email = j.email.toLowerCase()
      if (comptes.has(email)) return envoyer(422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' })
      comptes.set(email, { id: randomUUID(), password: j.password, data: j.data ?? {} })
      return envoyer(200, session(email))
    }
    if (p === '/token' && u.searchParams.get('grant_type') === 'password') {
      const email = j.email.toLowerCase(), c = comptes.get(email)
      if (!c || c.password !== j.password) return envoyer(400, { error: 'invalid_grant', error_description: 'Invalid login credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' })
      return envoyer(200, session(email))
    }
    if (p === '/token') { const e = jetons.get(j.refresh_token); return e ? envoyer(200, session(e)) : envoyer(400, { error: 'invalid_grant', msg: 'Invalid Refresh Token' }) }
    if (p === '/user') { const t = (req.headers.authorization || '').split('.')[1]; const c = t && JSON.parse(Buffer.from(t, 'base64url')); return c?.email && comptes.has(c.email) ? envoyer(200, utilisateur(c.email)) : envoyer(401, { msg: 'no' }) }
    if (p === '/logout') { res.writeHead(204, cors); return res.end() }
    return envoyer(404, { msg: 'inconnu ' + p })
  }
  res.writeHead(404, cors); res.end()
})
// Temps réel minimal (protocole Phoenix vsn 2.0.0) : présence + accusés de réception, pas de postgres_changes.
const wss = new WebSocketServer({ server: serveur, path: '/realtime/v1/websocket' })
const sujets = new Map() // topic -> Map(ws -> {joinRef, cle, metas})
let nref = 0
const env = (ws, joinRef, ref, topic, event, payload) => ws.readyState === 1 && ws.send(JSON.stringify([joinRef, ref, topic, event, payload]))
const diffusion = (topic, payload) => { for (const [ws, m] of sujets.get(topic) ?? []) env(ws, m.joinRef, null, topic, 'presence_diff', payload) }
const etat = (topic) => { const o = {}; for (const m of (sujets.get(topic) ?? new Map()).values()) if (m.metas) (o[m.cle] ??= { metas: [] }).metas.push(m.metas); return o }
const quitter = (ws, topic) => { const m = sujets.get(topic)?.get(ws); if (!m) return; sujets.get(topic).delete(ws); if (m.metas) diffusion(topic, { joins: {}, leaves: { [m.cle]: { metas: [m.metas] } } }) }
wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    let msg; try { msg = JSON.parse(String(data)) } catch { return }
    const [joinRef, ref, topic, event, payload] = msg
    if (event === 'heartbeat' || event === 'access_token') return env(ws, null, ref, topic, 'phx_reply', { status: 'ok', response: {} })
    if (event === 'phx_join') {
      const pg = (payload?.config?.postgres_changes ?? []).map((b, i) => ({ ...b, id: 1000 + i }))
      if (!sujets.has(topic)) sujets.set(topic, new Map())
      sujets.get(topic).set(ws, { joinRef, cle: payload?.config?.presence?.key || randomUUID(), metas: null })
      env(ws, joinRef, ref, topic, 'phx_reply', { status: 'ok', response: { postgres_changes: pg } })
      if (payload?.config?.presence?.enabled !== false) env(ws, joinRef, null, topic, 'presence_state', etat(topic))
      return
    }
    if (event === 'phx_leave') { quitter(ws, topic); return env(ws, joinRef, ref, topic, 'phx_reply', { status: 'ok', response: {} }) }
    if (event === 'presence') {
      const m = sujets.get(topic)?.get(ws)
      env(ws, joinRef, ref, topic, 'phx_reply', { status: 'ok', response: {} })
      if (!m) return
      if (payload.event === 'track') {
        const ancien = m.metas
        m.metas = { ...payload.payload, phx_ref: String(++nref) }
        diffusion(topic, { joins: { [m.cle]: { metas: [m.metas] } }, leaves: ancien ? { [m.cle]: { metas: [ancien] } } : {} })
      } else if (payload.event === 'untrack' && m.metas) { const a = m.metas; m.metas = null; diffusion(topic, { joins: {}, leaves: { [m.cle]: { metas: [a] } } }) }
      return
    }
    if (ref) env(ws, joinRef, ref, topic, 'phx_reply', { status: 'ok', response: {} })
  })
  ws.on('close', () => { for (const t of sujets.keys()) quitter(ws, t) })
})
serveur.listen(54321, '127.0.0.1', () => console.log('passerelle prête'))
