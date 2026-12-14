// Passerelle de test imitant Supabase : /rest/v1 -> PostgREST, /auth/v1 -> comptes en mémoire.
import http from 'node:http'
import { createHmac, randomUUID } from 'node:crypto'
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
http.createServer(async (req, res) => {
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
}).listen(54321, '127.0.0.1', () => console.log('passerelle prête'))
