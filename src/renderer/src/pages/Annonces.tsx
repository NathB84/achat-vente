import { useEffect, useMemo, useState } from 'react'
import { Distance } from '../components/Deplacement'
import { useSearchParams } from 'react-router-dom'
import { ArrowDown, Database, Plus, Search } from 'lucide-react'
import { normaliser } from '@shared/calculs'
import { dateFr, euros, km } from '@shared/format'
import { STATUTS_ANNONCE, type Annonce, type StatutAnnonce } from '@shared/types'
import { Bouton, Chargement, EnTetePage, EtatVide, MessageErreur, Pastille, Selection, cx } from '../components/ui'
import { Avatar, LienExterne } from '../components/communs'
import { DetailAnnonce, NouvelleAnnonce } from '../components/DetailAnnonce'
import { FormulaireMoto, type BrouillonMoto } from '../components/FormulaireMoto'
import { enregistrerAnnonce, historiquePrix, listerAnnonces } from '../lib/base'
import { useDonnees } from '../lib/donnees'
import { useEquipe } from '../lib/equipe'
import { useToast } from '../lib/toast'

type Tri = { cle: 'premiere_vue' | 'prix' | 'annee' | 'km' | 'titre'; sens: 1 | -1 }

export function PageAnnonces() {
  const [params, setParams] = useSearchParams()
  const { modeles, modele, nomDe, membres } = useEquipe()
  const { afficher } = useToast()
  const annonces = useDonnees(listerAnnonces, ['annonces'])
  const [texte, setTexte] = useState('')
  const [statut, setStatut] = useState<StatutAnnonce | ''>('')
  const [modeleId, setModeleId] = useState('')
  const [qui, setQui] = useState('')
  const [periode, setPeriode] = useState('')
  const [tri, setTri] = useState<Tri>({ cle: 'premiere_vue', sens: -1 })
  const [detail, setDetail] = useState<Annonce | null>(null)
  const [saisie, setSaisie] = useState(false)
  const [moto, setMoto] = useState<BrouillonMoto | null>(null)
  const [baisses, setBaisses] = useState<Set<string>>(new Set())

  // Ouverture directe d'une annonce (lien du fil d'activité)
  useEffect(() => {
    const id = params.get('id')
    if (id && annonces.donnees) {
      const a = annonces.donnees.find((x) => x.id === id)
      if (a) setDetail(a)
      setParams({}, { replace: true })
    }
  }, [params, annonces.donnees, setParams])

  // Annonces dont le prix a baissé (au moins deux prix relevés)
  useEffect(() => {
    if (!annonces.donnees?.length) return
    void Promise.all(annonces.donnees.filter((a) => a.statut === 'en_vente' && a.maj_le !== a.cree_le).slice(0, 60).map(async (a) => {
      const h = await historiquePrix(a.id)
      return h.length > 1 && h[h.length - 1].prix < h[0].prix ? a.id : null
    })).then((ids) => setBaisses(new Set(ids.filter(Boolean) as string[]))).catch(() => {})
  }, [annonces.donnees])

  const liste = useMemo(() => {
    const n = normaliser(texte)
    const limite = periode ? new Date(Date.now() - Number(periode) * 86400_000).toISOString().slice(0, 10) : ''
    return (annonces.donnees ?? [])
      .filter((a) => (!statut || a.statut === statut) && (!modeleId || (modeleId === '-' ? !a.modele_id : a.modele_id === modeleId)) && (!qui || a.ajoutee_par === qui) && (!limite || a.premiere_vue >= limite))
      .filter((a) => !n || normaliser(`${a.titre} ${a.ville ?? ''} ${modele(a.modele_id)?.nom ?? ''}`).includes(n))
      .sort((x, y) => {
        const a = x[tri.cle], b = y[tri.cle]
        if (a === null) return 1
        if (b === null) return -1
        return (typeof a === 'string' ? a.localeCompare(b as string, 'fr') : (a as number) - (b as number)) * tri.sens
      })
  }, [annonces.donnees, texte, statut, modeleId, qui, periode, tri, modele])

  const compte = (s: StatutAnnonce) => (annonces.donnees ?? []).filter((a) => a.statut === s).length
  const Entete = ({ cle, children, droite }: { cle: Tri['cle']; children: string; droite?: boolean }) => (
    <th className={cx('px-3 py-2 font-medium', droite && 'text-right')}>
      <button onClick={() => setTri((t) => ({ cle, sens: t.cle === cle ? (t.sens === 1 ? -1 : 1) : cle === 'titre' ? 1 : -1 }))} className={cx('inline-flex items-center gap-1', tri.cle === cle && 'text-texte')}>
        {children}{tri.cle === cle && <span>{tri.sens === 1 ? '↑' : '↓'}</span>}
      </button>
    </th>
  )

  return (
    <>
      <EnTetePage titre="Base d’annonces" sousTitre="Toutes les annonces relevées par l’équipe, en vente ou disparues : l’historique réel du marché." actions={<Bouton variante="principal" icone={Plus} onClick={() => setSaisie(true)}>Saisir une annonce</Bouton>} />
      <div className="space-y-4 p-8">
        <div className="flex flex-wrap items-end gap-3">
          <div className="relative min-w-[180px] flex-1">
            <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-texte-3" />
            <input className="champ pl-9" placeholder="Titre, ville, modèle…" value={texte} onChange={(e) => setTexte(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Pastille actif={statut === ''} onClick={() => setStatut('')}>Toutes {annonces.donnees?.length ?? ''}</Pastille>
            {STATUTS_ANNONCE.map((s) => <Pastille key={s.id} couleur={s.couleur} actif={statut === s.id} onClick={() => setStatut(s.id)}>{s.libelle} {compte(s.id)}</Pastille>)}
          </div>
          <Selection value={modeleId} onChange={(e) => setModeleId(e.target.value)} className="w-[170px]">
            <option value="">Tous les modèles</option>
            <option value="-">Non rattachées</option>
            {[...modeles].sort((a, b) => a.nom.localeCompare(b.nom, 'fr')).map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
          </Selection>
          <Selection value={periode} onChange={(e) => setPeriode(e.target.value)} className="w-[150px]">
            <option value="">Depuis toujours</option>
            <option value="7">7 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="90">3 derniers mois</option>
            <option value="365">12 derniers mois</option>
          </Selection>
          {membres.length > 1 && (
            <Selection value={qui} onChange={(e) => setQui(e.target.value)} className="w-[130px]">
              <option value="">Tout le monde</option>
              {membres.map((m) => <option key={m.email} value={m.email}>{m.nom}</option>)}
            </Selection>
          )}
        </div>

        <section className="overflow-hidden rounded-carte border border-ligne bg-surface shadow-carte">
          {annonces.erreur ? <MessageErreur message={annonces.erreur} onReessayer={annonces.recharger} /> : annonces.chargement && !annonces.donnees ? <Chargement /> : liste.length === 0 ? (
            <EtatVide icone={Database} titre={annonces.donnees?.length ? 'Aucune annonce ne correspond' : 'La base est vide'} texte="Ouvrez Leboncoin depuis une fiche modèle, ouvrez une annonce et cliquez sur « Enregistrer cette annonce ». Vous pouvez aussi en saisir une à la main." />
          ) : (
            <table className="w-full text-[13px]">
              <thead className="border-b border-ligne bg-surface-2/50 text-left text-[12px] text-texte-3">
                <tr>
                  <Entete cle="titre">Annonce</Entete>
                  <Entete cle="prix" droite>Prix</Entete>
                  <Entete cle="annee" droite>Année</Entete>
                  <Entete cle="km" droite>Km</Entete>
                  <th className="px-3 py-2 font-medium">Ville</th>
                  <Entete cle="premiere_vue">Vue le</Entete>
                  <th className="px-3 py-2 font-medium">Statut</th>
                  <th className="px-3 py-2 font-medium">Par</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ligne">
                {liste.map((a) => {
                  const s = STATUTS_ANNONCE.find((x) => x.id === a.statut)!
                  return (
                    <tr key={a.id} onClick={() => setDetail(a)} className={cx('cursor-pointer hover:bg-surface-2/60', a.statut !== 'en_vente' && 'text-texte-2')}>
                      <td className="max-w-[360px] px-3 py-2.5">
                        <p className="truncate font-medium text-texte">{a.titre}</p>
                        <p className="truncate text-[12px] text-texte-3">{modele(a.modele_id)?.nom ?? 'Non rattachée'} · {a.site ?? 'Saisie'} <LienExterne url={a.url} className="ml-1 text-[12px]">Ouvrir</LienExterne></p>
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium tabular-nums">
                        {baisses.has(a.id) && <ArrowDown size={12} className="mr-1 inline text-succes" aria-label="Prix en baisse" />}
                        {euros(a.prix)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{a.annee ?? '–'}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{km(a.km)}</td>
                      <td className="max-w-[160px] px-3 py-2.5 text-texte-2"><p className="truncate">{a.ville ?? '–'}</p>{a.statut === 'en_vente' && <Distance lieu={a.ville} />}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-texte-2">{dateFr(a.premiere_vue)}</td>
                      <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1.5 whitespace-nowrap"><i className="size-2 rounded-full" style={{ background: s.couleur }} />{s.libelle}{a.fin_le && <span className="text-[11.5px] text-texte-3">{dateFr(a.fin_le)}</span>}</span></td>
                      <td className="px-3 py-2.5"><Avatar email={a.ajoutee_par} nom={nomDe(a.ajoutee_par)} taille={20} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </section>
        <p className="text-[12px] text-texte-3">Une annonce disparue de Leboncoin ? Ouvrez-la et passez-la en « Vendue » (le vendeur l’a confirmé ou elle est partie vite) ou « Retirée ». Elle reste dans la base pour les statistiques.</p>
      </div>
      {detail && <DetailAnnonce annonce={detail} onFermer={() => setDetail(null)} onNouvelleMoto={setMoto} />}
      <NouvelleAnnonce
        ouverte={saisie}
        onFermer={() => setSaisie(false)}
        onEnregistrer={async (a) => {
          try {
            const r = await enregistrerAnnonce({ ...a, titre: a.titre.trim(), site: a.url ? new URL(a.url).hostname.replace(/^www\./, '') : 'Saisie' })
            afficher('succes', r.deja ? 'Annonce déjà connue : mise à jour' : 'Annonce enregistrée')
            setSaisie(false)
          } catch (e) {
            afficher('erreur', (e as Error).message)
          }
        }}
      />
      <FormulaireMoto moto={moto} onFermer={() => setMoto(null)} />
    </>
  )
}
