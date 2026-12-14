import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LineChart, Target } from 'lucide-react'
import { cote, statistiquesPrix } from '@shared/calculs'
import { euros } from '@shared/format'
import type { Annonce } from '@shared/types'
import { Bouton, Carte, Chargement, EnTetePage, EtatVide, Segments, Selection } from '../components/ui'
import { Chiffre } from '../components/communs'
import { NuagePrix } from '../components/NuagePrix'
import { DetailAnnonce } from '../components/DetailAnnonce'
import { FormulaireMoto, type BrouillonMoto } from '../components/FormulaireMoto'
import { enregistrerModele, listerAnnonces } from '../lib/base'
import { useDonnees } from '../lib/donnees'
import { useEquipe } from '../lib/equipe'
import { useToast } from '../lib/toast'

/** Prix réels relevés par l'équipe, modèle par modèle. */
export function PageMarche() {
  const [params, setParams] = useSearchParams()
  const { modeles, modele, rechargerModeles } = useEquipe()
  const { afficher } = useToast()
  const annonces = useDonnees(listerAnnonces, ['annonces'])
  const [axe, setAxe] = useState<'annee' | 'km'>('annee')
  const [detail, setDetail] = useState<Annonce | null>(null)
  const [moto, setMoto] = useState<BrouillonMoto | null>(null)

  const parModele = useMemo(() => {
    const t = new Map<string, Annonce[]>()
    for (const a of annonces.donnees ?? []) if (a.modele_id) t.set(a.modele_id, [...(t.get(a.modele_id) ?? []), a])
    return t
  }, [annonces.donnees])
  const choix = params.get('modele') ?? [...parModele.entries()].sort((a, b) => b[1].length - a[1].length)[0]?.[0] ?? ''
  const m = modele(choix)
  const liste = parModele.get(choix) ?? []
  const stats = statistiquesPrix(liste.filter((a) => a.prix !== null).map((a) => a.prix!))
  const vendues = liste.filter((a) => a.statut === 'vendue')
  const statsVendues = statistiquesPrix(vendues.filter((a) => a.prix !== null).map((a) => a.prix!))
  const delais = vendues.filter((a) => a.fin_le).map((a) => (new Date(a.fin_le!).getTime() - new Date(a.premiere_vue).getTime()) / 86400_000)
  const parAnnee = useMemo(() => {
    const t = new Map<number, number[]>()
    for (const a of liste) if (a.annee && a.prix) t.set(a.annee, [...(t.get(a.annee) ?? []), a.prix])
    return [...t.entries()].sort((a, b) => a[0] - b[0]).map(([annee, p]) => ({ annee, s: statistiquesPrix(p)! }))
  }, [liste])

  // Écart moyen entre les prix relevés et la cote de la fiche, à année et kilométrage égaux
  const recalage = useMemo(() => {
    if (!m) return null
    const sansRecalage = { ...m, cote_relevee: null }
    const base = vendues.filter((a) => a.prix && a.annee).length >= 5 ? vendues : liste
    const ratios = base.filter((a) => a.prix && a.annee).map((a) => a.prix! / cote(sansRecalage, a.annee, a.km))
    const s = statistiquesPrix(ratios)
    if (!s || s.nombre < 5) return null
    const milieu = (m.prix_min + m.prix_max) / 2
    const actuel = m.cote_relevee ?? milieu
    const nouvelle = Math.round((milieu * s.mediane) / 50) * 50
    return { cote: nouvelle, ecart: Math.round((nouvelle / actuel - 1) * 100), nombre: s.nombre, vendues: base === vendues }
  }, [m, liste, vendues])

  return (
    <>
      <EnTetePage
        titre="Prix du marché"
        sousTitre="Ce qui se vend vraiment, d’après les annonces relevées par l’équipe."
        actions={
          <Selection value={choix} onChange={(e) => setParams({ modele: e.target.value })} className="w-[240px]">
            {!choix && <option value="">Choisir un modèle</option>}
            {[...modeles].sort((a, b) => a.nom.localeCompare(b.nom, 'fr')).map((x) => <option key={x.id} value={x.id}>{x.nom} ({parModele.get(x.id)?.length ?? 0})</option>)}
          </Selection>
        }
      />
      <div className="space-y-5 p-8">
        {!annonces.donnees ? <Chargement /> : !m ? (
          <EtatVide icone={LineChart} titre="Pas encore d’annonces" texte="Enregistrez des annonces depuis la fenêtre Leboncoin : les prix du marché se construisent ici, modèle par modèle." action={<Link to="/rechercher"><Bouton variante="principal">Rechercher</Bouton></Link>} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <Chiffre libelle="Annonces relevées" valeur={liste.length} detail={`${liste.filter((a) => a.statut === 'en_vente').length} encore en vente`} />
              <Chiffre libelle="Prix médian affiché" valeur={euros(stats?.mediane)} detail={stats ? `moitié entre ${euros(Math.round(stats.q1 / 100) * 100)} et ${euros(Math.round(stats.q3 / 100) * 100)}` : undefined} />
              <Chiffre libelle="Prix médian des vendues" valeur={euros(statsVendues?.mediane)} detail={`${vendues.length} vendue${vendues.length > 1 ? 's' : ''}`} />
              <Chiffre libelle="Délai de vente moyen" valeur={delais.length ? `${Math.round(delais.reduce((s, x) => s + x, 0) / delais.length)} jours` : '–'} detail="entre la 1re vue et la disparition" />
            </div>
            <Carte titre={m.nom} icone={LineChart} action={<Segments valeur={axe} onChange={setAxe} options={[{ id: 'annee', libelle: 'Selon l’année' }, { id: 'km', libelle: 'Selon le kilométrage' }]} />}>
              <NuagePrix annonces={liste} axe={axe} onChoisir={setDetail} cote={(a) => cote(m, a, null)} hauteur={300} />
            </Carte>
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <Carte titre="Par année">
                {parAnnee.length === 0 ? <p className="text-[13px] text-texte-3">Pas d’année renseignée.</p> : (
                  <table className="w-full text-[13px]">
                    <thead className="text-left text-[12px] text-texte-3"><tr><th className="py-1 font-medium">Année</th><th className="py-1 text-right font-medium">Annonces</th><th className="py-1 text-right font-medium">Médiane</th><th className="py-1 text-right font-medium">Cote de la fiche</th></tr></thead>
                    <tbody className="divide-y divide-ligne">
                      {parAnnee.map(({ annee, s }) => (
                        <tr key={annee}><td className="py-1.5">{annee}</td><td className="py-1.5 text-right tabular-nums">{s.nombre}</td><td className="py-1.5 text-right font-medium tabular-nums">{euros(s.mediane)}</td><td className="py-1.5 text-right tabular-nums text-texte-3">{euros(cote(m, annee, null))}</td></tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Carte>
              <Carte titre="Recaler la fiche" icone={Target}>
                <p className="text-[13px] leading-relaxed text-texte-2">
                  {recalage ? <>À année et kilométrage égaux, vos annonces{recalage.vendues ? ' vendues' : ''} sont en moyenne <b>{recalage.ecart >= 0 ? `${recalage.ecart} % au-dessus` : `${-recalage.ecart} % en dessous`}</b> de la cote de la fiche ({recalage.nombre} annonces comparées).</> : 'Il faut au moins 5 annonces avec année et prix pour comparer avec la cote de la fiche.'}
                </p>
                <div className="mt-4 flex gap-2">
                  <Bouton disabled={!recalage || Math.abs(recalage.ecart) < 2} onClick={() => recalage && void enregistrerModele({ id: m.id, cote_relevee: recalage.cote }).then(rechargerModeles).then(() => afficher('succes', 'Cote recalée pour toute l’équipe'))}>
                    {recalage ? `Recaler la cote à ${euros(recalage.cote)}` : 'Recaler la cote'}
                  </Bouton>
                  <Link to={`/modeles/${m.id}`}><Bouton variante="discret">Voir la fiche</Bouton></Link>
                </div>
                <p className="mt-2 text-[12px] text-texte-3">La cote d’une fiche est sa valeur en milieu de gamme ; toutes les estimations (achat visé, marge, analyse) en dépendent, pour vous deux.</p>
              </Carte>
            </div>
          </>
        )}
      </div>
      {detail && <DetailAnnonce annonce={detail} onFermer={() => setDetail(null)} onNouvelleMoto={setMoto} />}
      <FormulaireMoto moto={moto} onFermer={() => setMoto(null)} />
    </>
  )
}
