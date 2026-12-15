import { useMemo, useState } from 'react'
import { avecCatalogue, complementDe } from '@shared/catalogue'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, Bike, ClipboardCheck, Copy, Database, Gauge, Pencil, Plus, Sparkles, Star, Tag } from 'lucide-react'
import { analyserAnnonce, cote, cvDuModele, LIBELLES_VERDICT, potentiel, statistiquesPrix } from '@shared/calculs'
import { CONTROLES_COMMUNS } from '@shared/donnees-initiales'
import { dateFr, euros, km } from '@shared/format'
import type { Annonce } from '@shared/types'
import { Bouton, Carte, EnTetePage, EtatVide, Pastille } from '../components/ui'
import { ChampNombre, Chiffre, Ligne, Liquidite, Liste } from '../components/communs'
import { CarteRecherche } from '../components/CarteRecherche'
import { NuagePrix } from '../components/NuagePrix'
import { FormulaireModele } from '../components/FormulaireModele'
import { FormulaireMoto, type BrouillonMoto } from '../components/FormulaireMoto'
import { DetailAnnonce } from '../components/DetailAnnonce'
import { assurerModele, enregistrerAnnonce, enregistrerModele, listerAnnonces } from '../lib/base'
import { useDonnees } from '../lib/donnees'
import { useEquipe } from '../lib/equipe'
import { useToast } from '../lib/toast'

export function PageFicheModele() {
  const { id } = useParams()
  const naviguer = useNavigate()
  const { modeles, hypotheses, rechargerModeles } = useEquipe()
  const { afficher } = useToast()
  const m = useMemo(() => avecCatalogue(modeles).find((x) => x.id === id), [modeles, id])
  const annonces = useDonnees(listerAnnonces, ['annonces'])
  const [edition, setEdition] = useState(false)
  const [moto, setMoto] = useState<BrouillonMoto | null>(null)
  const [detail, setDetail] = useState<Annonce | null>(null)
  const [saisie, setSaisie] = useState<{ prix: number | null; annee: number | null; km: number | null; remise: number | null; url: string }>({ prix: null, annee: null, km: null, remise: hypotheses.remise_en_etat, url: '' })
  const [cotePerso, setCotePerso] = useState<number | null>(null)

  const liees = useMemo(() => (annonces.donnees ?? []).filter((a) => a.modele_id === id), [annonces.donnees, id])
  if (!m) return <EtatVide icone={Bike} titre="Fiche introuvable" action={<Bouton onClick={() => naviguer('/modeles')}>Voir les modèles</Bouton>} />

  const p = potentiel(m, hypotheses)
  const analyse = saisie.prix ? analyserAnnonce(m, hypotheses, { prix: saisie.prix, annee: saisie.annee, km: saisie.km, remise: saisie.remise }) : null
  const stats = statistiquesPrix(liees.filter((a) => a.prix !== null).map((a) => a.prix!))
  const vendues = liees.filter((a) => a.statut === 'vendue' && a.fin_le)
  const delai = vendues.length ? Math.round(vendues.reduce((s, a) => s + (new Date(a.fin_le!).getTime() - new Date(a.premiere_vue).getTime()) / 86400_000, 0) / vendues.length) : null
  const milieu = Math.round((m.prix_min + m.prix_max) / 2)

  const copierMessage = async () => {
    await navigator.clipboard.writeText(`Bonjour, votre ${m.nom} m'intéresse. Est-elle toujours disponible ? Avez-vous les factures d'entretien, et à quand remontent le kit chaîne et les pneus ? A-t-elle déjà chuté ? Le contrôle technique est-il fait ? Pouvez-vous me générer le rapport HistoVec ? Je peux venir la voir rapidement, paiement par virement instantané. Merci !`)
    afficher('succes', 'Message copié')
  }
  const enregistrerSaisie = async () => {
    if (!saisie.prix) return
    try {
      const r = await enregistrerAnnonce({ titre: `${m.nom}${saisie.annee ? ` ${saisie.annee}` : ''}`, site: saisie.url ? new URL(saisie.url).hostname.replace(/^www\./, '') : 'Saisie', url: saisie.url || null, prix: saisie.prix, annee: saisie.annee, km: saisie.km, ville: null, modele_id: m.id })
      afficher('succes', r.deja ? 'Annonce déjà connue : prix mis à jour' : 'Annonce enregistrée dans la base')
    } catch (e) {
      afficher('erreur', (e as Error).message)
    }
  }

  return (
    <>
      <EnTetePage
        titre={m.nom}
        sousTitre={
          <span className="flex flex-wrap items-center gap-1.5 pt-1">
            {m.segment && <Pastille>{m.segment}</Pastille>}
            {m.annees && <Pastille>{m.annees}</Pastille>}
            {m.cc && <Pastille>{m.cc} cm³</Pastille>}
            {m.a2 && <Pastille couleur="#34c759">A2</Pastille>}
            <Pastille>Revente <Liquidite n={m.liquidite} /></Pastille>
          </span>
        }
        actions={
          <>
            <Bouton variante="discret" icone={Star} onClick={() => void assurerModele(m.id).then(() => enregistrerModele({ id: m.id, suivi: !m.suivi })).then(rechargerModeles)}>{m.suivi ? 'Suivi' : 'Suivre'}</Bouton>
            <Bouton icone={Pencil} onClick={() => setEdition(true)}>Modifier la fiche</Bouton>
          </>
        }
      />
      <div className="space-y-5 p-8">
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
          <Chiffre libelle={`Cote ${p.annee}, ${km(p.km)}`} valeur={euros(p.cote)} />
          <Chiffre libelle="Acheter jusqu’à" valeur={euros(Math.round(p.achat / 100) * 100)} detail={`${hypotheses.decote_achat} % sous la cote`} />
          <Chiffre libelle="Marge potentielle" valeur={euros(p.marge)} couleur={p.marge > 0 ? 'var(--succes)' : 'var(--danger)'} detail={`rentabilité ${Math.round(p.rentabilite)} %`} />
          <Chiffre libelle="Carte grise" valeur={euros(p.frais.cg, 2)} detail={`≈ ${cvDuModele(m)} CV fiscaux`} />
          <Chiffre libelle="Annonces dans la base" valeur={liees.length} detail={stats ? `médiane ${euros(stats.mediane)}` : 'aucune encore'} />
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="space-y-5">
            <CarteRecherche modele={m} />
            <Carte titre="Analyser une annonce" icone={Gauge}>
              <div className="grid grid-cols-4 gap-3">
                <ChampNombre libelle="Prix affiché" unite="€" valeur={saisie.prix} onChange={(v) => setSaisie((s) => ({ ...s, prix: v }))} />
                <ChampNombre libelle="Année" valeur={saisie.annee} onChange={(v) => setSaisie((s) => ({ ...s, annee: v }))} placeholder={String(p.annee)} />
                <ChampNombre libelle="Kilométrage" unite="km" valeur={saisie.km} onChange={(v) => setSaisie((s) => ({ ...s, km: v }))} />
                <ChampNombre libelle="Remise en état" unite="€" valeur={saisie.remise} onChange={(v) => setSaisie((s) => ({ ...s, remise: v }))} />
              </div>
              <label className="mt-3 block">
                <span className="mb-1 block text-[12px] font-medium text-texte-2">Lien de l’annonce (facultatif)</span>
                <input className="champ" type="url" placeholder="https://www.leboncoin.fr/…" value={saisie.url} onChange={(e) => setSaisie((s) => ({ ...s, url: e.target.value }))} />
              </label>
              {!analyse ? <p className="mt-4 text-[12.5px] text-texte-3">Entrez le prix affiché : le verdict se calcule tout de suite.</p> : (
                <div className="anim-fondu mt-5">
                  <div className="flex items-baseline justify-between">
                    <p className={`text-[13px] font-semibold ${analyse.verdict === 'bonne' ? 'text-succes' : analyse.verdict === 'juste' ? 'text-alerte' : 'text-danger'}`}>{LIBELLES_VERDICT[analyse.verdict]}</p>
                    <p className={`text-[26px] font-semibold tracking-tight tabular-nums ${analyse.marge >= 0 ? 'text-succes' : 'text-danger'}`}>{analyse.marge >= 0 ? '+' : ''}{euros(analyse.marge)}</p>
                  </div>
                  <p className="mb-2 text-[12.5px] text-texte-3">Marge nette si achetée {euros(analyse.achat)} (−8 % négociés). Annonce {analyse.ecart >= 0 ? `${Math.round(analyse.ecart)} % sous` : `${Math.round(-analyse.ecart)} % au-dessus de`} la cote.</p>
                  <Ligne libelle="Revente estimée (cote)" valeur={`+${euros(analyse.revente)}`} />
                  <Ligne libelle="Achat négocié" valeur={`−${euros(analyse.achat)}`} />
                  <Ligne libelle="Carte grise" valeur={`−${euros(analyse.cg)}`} />
                  <Ligne libelle="Remise en état" valeur={`−${euros(analyse.remise)}`} />
                  <Ligne libelle="Trajet, assurance, annonce" valeur={`−${euros(analyse.divers)}`} />
                  {analyse.cotisations > 0 && <Ligne libelle="Cotisations micro-entreprise" valeur={`−${euros(analyse.cotisations)}`} />}
                  <p className="mt-3 text-[13px]">Achat maximum pour {euros(hypotheses.marge_visee)} de marge : <b className="tabular-nums">{euros(analyse.achatMax)}</b></p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Bouton variante="principal" icone={Plus} onClick={() => setMoto({ modele_id: m.id, annee: saisie.annee ?? analyse.annee, km: saisie.km, prix_achat: analyse.achat, frais: Math.round(analyse.couts), prix_vente: Math.round(analyse.revente), url: saisie.url || null, statut: 'Repérée', notes: `Annonce à ${euros(saisie.prix)}, marge estimée ${euros(analyse.marge)}` })}>Ajouter à nos motos</Bouton>
                    <Bouton icone={Database} onClick={() => void enregistrerSaisie()}>Enregistrer dans la base</Bouton>
                    <Bouton variante="discret" icone={Copy} onClick={() => void copierMessage()}>Message au vendeur</Bouton>
                  </div>
                </div>
              )}
            </Carte>
            {(complementDe(m.id)?.points_forts.length ?? 0) > 0 && <Carte titre="Points forts" icone={Star}><Liste points={complementDe(m.id)!.points_forts} /></Carte>}
            {m.risques.length > 0 && <Carte titre="Risques connus" icone={AlertTriangle}><Liste points={m.risques} /></Carte>}
            {(complementDe(m.id)?.options.length ?? 0) > 0 && <Carte titre="Options, versions et couleurs recherchées" icone={Sparkles}><Liste points={complementDe(m.id)!.options} /></Carte>}
            <Carte titre="À contrôler sur place" icone={ClipboardCheck}>
              <Liste points={m.a_verifier} />
              <details className="mt-3">
                <summary className="cursor-pointer text-[12.5px] text-texte-3">Contrôles communs à toutes les motos</summary>
                <div className="mt-3 space-y-3">{CONTROLES_COMMUNS.map((c) => <div key={c.titre}><p className="mb-1 text-[12.5px] font-semibold">{c.titre}</p><Liste points={c.points} /></div>)}</div>
              </details>
            </Carte>
          </div>

          <div className="space-y-5">
            <Carte titre="Annonces relevées" icone={Database} action={<Link to={`/marche?modele=${m.id}`} className="text-[12.5px] text-accent">Prix du marché</Link>}>
              <NuagePrix annonces={liees} onChoisir={setDetail} cote={(a) => cote(m, a, null)} hauteur={220} />
              {stats && (
                <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                  {[['Médiane', euros(stats.mediane)], ['Moitié entre', `${(Math.round(stats.q1 / 100) / 10).toLocaleString('fr-FR')} et ${(Math.round(stats.q3 / 100) / 10).toLocaleString('fr-FR')} k€`], ['Vendues', String(liees.filter((a) => a.statut === 'vendue').length)], ['Délai de vente', delai !== null ? `${delai} j` : '–']].map(([l, v]) => (
                    <div key={l} className="rounded-xl bg-surface-2/60 px-2 py-2"><p className="text-[11px] text-texte-3">{l}</p><p className="text-[13px] font-semibold tabular-nums">{v}</p></div>
                  ))}
                </div>
              )}
              {liees.length > 0 && (
                <ul className="mt-3 divide-y divide-ligne">
                  {liees.slice(0, 6).map((a) => (
                    <li key={a.id}>
                      <button onClick={() => setDetail(a)} className="flex w-full items-center gap-3 py-2 text-left text-[13px]">
                        <span className="min-w-0 flex-1 truncate">{a.titre}</span>
                        <span className="text-texte-3">{[a.annee, km(a.km)].join(' · ')}</span>
                        <span className="w-20 text-right font-medium tabular-nums">{euros(a.prix)}</span>
                        <span className="w-24 text-right text-[12px] whitespace-nowrap text-texte-3">{dateFr(a.premiere_vue)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Carte>
            <Carte titre="Prix du marché" icone={Tag}>
              <div className="flex items-center justify-between text-[13px]">
                <span><b className="tabular-nums">{euros(m.prix_min)}</b> <span className="text-texte-3">en {m.annee_min}</span></span>
                <span className="mx-3 h-1.5 flex-1 rounded-full bg-gradient-to-r from-[#30b0c7] to-[#0a84ff]" />
                <span><b className="tabular-nums">{euros(m.prix_max)}</b> <span className="text-texte-3">en {m.annee_max}</span></span>
              </div>
              <div className="mt-4 flex items-end gap-2">
                <ChampNombre className="flex-1" libelle="Cote relevée, milieu de gamme" unite="€" valeur={cotePerso ?? m.cote_relevee ?? milieu} onChange={setCotePerso} aide={stats ? `Médiane de vos ${stats.nombre} annonces : ${euros(stats.mediane)}` : 'Recalez-la avec vos relevés réels.'} />
                <Bouton className="mb-[22px]" onClick={() => void enregistrerModele({ id: m.id, cote_relevee: Math.round(cotePerso ?? m.cote_relevee ?? milieu) }).then(rechargerModeles).then(() => afficher('succes', 'Cote enregistrée pour l’équipe'))}>Enregistrer</Bouton>
              </div>
              <p className="text-[12px] text-texte-3">Fourchette indicative. Environ {cvDuModele(m)} CV fiscaux (vérifier case P.6).</p>
            </Carte>
            {m.plus_values.length > 0 && <Carte titre="Accessoires qui valorisent"><Liste points={m.plus_values} /><p className="mt-2 text-[12px] text-texte-3">Un accessoire se revend en général moins que son prix. Gardez les pièces d’origine.</p></Carte>}
          </div>
        </div>
      </div>
      <FormulaireModele modele={edition ? m : null} onFermer={() => setEdition(false)} />
      <FormulaireMoto moto={moto} onFermer={() => setMoto(null)} />
      {detail && <DetailAnnonce annonce={detail} onFermer={() => setDetail(null)} onNouvelleMoto={setMoto} />}
    </>
  )
}
