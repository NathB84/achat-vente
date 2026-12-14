import { BaseWindow, WebContentsView } from 'electron'
import type { AnnonceLue } from '@shared/types'

/**
 * Fenêtre « Leboncoin / AutoScout24 » : une barre de l'application au-dessus du site.
 * Le site tourne dans une session séparée, sans accès à l'application ni aux données.
 * Rien n'est relevé automatiquement : seule l'annonce affichée est lue, et uniquement sur clic.
 */

const HAUTEUR_BARRE = 52
const fenetres = new Map<number, { f: BaseWindow; statut: (t: string, c?: string) => void }>()
let compteur = 0

/** Lit l'annonce affichée : données publiées par le site (Leboncoin : __NEXT_DATA__ ; sinon JSON-LD schema.org). */
const LECTEUR = `(() => {
  const r = { url: location.href.split('#')[0], titre: null, prix: null, annee: null, km: null, ville: null }
  const num = (x) => { if (x === null || x === undefined || x === '') return null; const n = Number(String(x).replace(/[\\s\\u00a0\\u202f€]/g, '').replace(',', '.')); return Number.isFinite(n) ? n : null }
  try {
    const nd = JSON.parse(document.getElementById('__NEXT_DATA__').textContent)
    const ad = nd && nd.props && nd.props.pageProps && nd.props.pageProps.ad
    if (ad) {
      r.titre = ad.subject || null
      r.prix = num(Array.isArray(ad.price) ? ad.price[0] : ad.price)
      for (const a of ad.attributes || []) {
        if (a.key === 'regdate') r.annee = num(a.value)
        if (a.key === 'mileage') r.km = num(a.value)
      }
      if (ad.location) r.ville = [ad.location.city, ad.location.zipcode].filter(Boolean).join(' ') || null
    }
  } catch (e) {}
  for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const d = JSON.parse(s.textContent)
      const liste = Array.isArray(d) ? d : (d['@graph'] || [d])
      for (const o of liste) {
        const types = [].concat(o['@type'] || [])
        if (!types.some((t) => /Motorcycle|Car|Vehicle|Product/.test(t))) continue
        const offre = Array.isArray(o.offers) ? o.offers[0] : o.offers
        if (r.titre === null) r.titre = o.name || null
        if (r.prix === null && offre) r.prix = num(offre.price)
        if (r.km === null && o.mileageFromOdometer) r.km = num(o.mileageFromOdometer.value !== undefined ? o.mileageFromOdometer.value : o.mileageFromOdometer)
        if (r.annee === null) r.annee = num(String(o.vehicleModelDate || o.dateVehicleFirstRegistered || o.productionDate || '').slice(0, 4))
      }
    } catch (e) {}
  }
  if (r.titre === null) { const h = document.querySelector('h1'); if (h) r.titre = h.textContent.trim().slice(0, 140) }
  return r
})()`

const echapper = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

function barreHtml(titre: string, mac: boolean) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<style>
  :root { color-scheme: light dark; --fond:#f5f5f7; --texte:#1d1d1f; --t3:#86868b; --ligne:rgb(0 0 0/.08); --accent:#0071e3 }
  @media (prefers-color-scheme: dark) { :root { --fond:#1f1f22; --texte:#f5f5f7; --t3:#8e8e93; --ligne:rgb(255 255 255/.1); --accent:#0a84ff } }
  * { box-sizing:border-box } body { margin:0; height:${HAUTEUR_BARRE}px; display:flex; align-items:center; gap:10px; padding:0 14px 0 ${mac ? 84 : 14}px; background:var(--fond); color:var(--texte);
    font:13px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; border-bottom:1px solid var(--ligne); -webkit-app-region:drag; user-select:none }
  a, button { -webkit-app-region:no-drag; text-decoration:none; color:inherit; font:inherit; border:0; cursor:default }
  .nav { width:28px; height:28px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:16px }
  .nav:hover { background:var(--ligne) }
  .info { flex:1; min-width:0; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; color:var(--t3); font-size:12px } .info b { color:var(--texte); font-weight:600 }
  #statut { max-width:420px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font-size:12px } #statut.ok { color:#1f9d4f } #statut.err { color:#e5342b }
  .principal { background:var(--accent); color:#fff; border-radius:999px; padding:6px 14px; font-weight:500; white-space:nowrap } .principal:hover { filter:brightness(1.1) }
</style></head><body>
  <a class="nav" href="av-action://retour" title="Page précédente">‹</a><a class="nav" href="av-action://avancer" title="Page suivante">›</a>
  <span class="info"><b>${echapper(titre)}</b> · ouvrez une annonce puis enregistrez-la dans la base commune</span>
  <span id="statut"></span>
  <a class="principal" href="av-action://ajouter">+ Enregistrer cette annonce</a>
  <script>window.statut = (t, c) => { const s = document.getElementById('statut'); s.textContent = t; s.className = c || '' }</script>
</body></html>`
}

export function ouvrirFenetreMarche(o: { titre: string; url: string; surAnnonce: (fenetreId: number, a: AnnonceLue) => void }): void {
  const f = new BaseWindow({ width: 1280, height: 900, minWidth: 900, minHeight: 600, title: o.titre, titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default', autoHideMenuBar: true })
  const id = ++compteur
  const barre = new WebContentsView({ webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: true } })
  const site = new WebContentsView({ webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, partition: 'persist:marche' } })
  f.contentView.addChildView(site)
  f.contentView.addChildView(barre)
  const placer = () => {
    const { width, height } = f.getContentBounds()
    barre.setBounds({ x: 0, y: 0, width, height: HAUTEUR_BARRE })
    site.setBounds({ x: 0, y: HAUTEUR_BARRE, width, height: height - HAUTEUR_BARRE })
  }
  placer()
  f.on('resize', placer)
  const statut = (t: string, c = '') => void barre.webContents.executeJavaScript(`window.statut(${JSON.stringify(t)}, ${JSON.stringify(c)})`).catch(() => {})
  fenetres.set(id, { f, statut })
  void barre.webContents.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(barreHtml(o.titre, process.platform === 'darwin'))}`)
  void site.webContents.loadURL(o.url)

  site.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) void site.webContents.loadURL(url)
    return { action: 'deny' }
  })
  barre.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  let dernierAjout = 0
  barre.webContents.on('will-navigate', async (e, url) => {
    e.preventDefault()
    // Un même clic peut déclencher deux navigations : on ne lit l'annonce qu'une fois.
    if (url.endsWith('ajouter')) {
      if (Date.now() - dernierAjout < 1500) return
      dernierAjout = Date.now()
    }
    const action = url.replace('av-action://', '')
    const w = site.webContents
    if (action === 'retour' && w.navigationHistory.canGoBack()) w.navigationHistory.goBack()
    else if (action === 'avancer' && w.navigationHistory.canGoForward()) w.navigationHistory.goForward()
    else if (action === 'ajouter') {
      try {
        const lu = (await w.executeJavaScript(LECTEUR, true)) as Omit<AnnonceLue, 'site'>
        const hote = new URL(lu.url).hostname
        const s = hote.endsWith('leboncoin.fr') ? 'Leboncoin' : hote.endsWith('autoscout24.fr') ? 'AutoScout24' : hote.replace(/^www\./, '')
        statut('Lecture…')
        o.surAnnonce(id, { ...lu, site: s })
      } catch (err) {
        statut(`Impossible de lire la page : ${(err as Error).message}`, 'err')
      }
    }
  })
  site.webContents.on('did-navigate', () => statut(''))
  f.on('closed', () => {
    fenetres.delete(id)
    site.webContents.close()
    barre.webContents.close()
  })
}

export function statutFenetreMarche(id: number, texte: string, ok: boolean) {
  fenetres.get(id)?.statut(texte, ok ? 'ok' : 'err')
}
