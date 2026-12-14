import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, Bike, Database, Search, Sparkles, TrendingUp } from 'lucide-react'
import { margeMoto, potentiel } from '@shared/calculs'
import { depuis, euros, km, prenom } from '@shared/format'
import { COULEURS_STATUT_MOTO } from '@shared/types'
import { Bouton, Carte, Chargement, EnTetePage, EtatVide, MessageErreur } from '../components/ui'
import { Avatar, Chiffre } from '../components/communs'
import { av } from '../lib/av'
import { activiteRecente, listerAnnonces, listerMotos } from '../lib/base'
import { useDonnees } from '../lib/donnees'
import { useEquipe } from '../lib/equipe'

export function PageTableauDeBord() {
  const naviguer = useNavigate()
  const { moi, hypotheses, modeles, nomDe, modele } = useEquipe()
  const motos = useDonnees(listerMotos, ['motos'])
  const annonces = useDonnees(listerAnnonces, ['annonces'])
  const fil = useDonnees(() => activiteRecente(15), ['activite'])

  const chiffres = useMemo(() => {
    const m = motos.donnees ?? []
    const vendues = m.filter((x) => x.statut === 'Vendue')
    const detenues = m.filter((x) => x.statut === 'Achetée' || x.statut === 'En vente')
    const engage = detenues.reduce((s, x) => s + (x.prix_achat || 0) + (x.frais || 0), 0)
    const il30 = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10)
    return {
      marge: vendues.reduce((s, x) => s + margeMoto(x), 0),
      vendues: vendues.length,
      engage,
      libre: hypotheses.budget - engage,
      detenues: detenues.length,
      annonces30: (annonces.donnees ?? []).filter((a) => a.premiere_vue >= il30).length,
      annoncesTotal: annonces.donnees?.length ?? 0
    }
  }, [motos.donnees, annonces.donnees, hypotheses.budget])

  const opportunites = useMemo(() => modeles.filter((m) => m.suivi).map((m) => ({ m, p: potentiel(m, hypotheses) })).sort((a, b) => b.p.marge - a.p.marge).slice(0, 5), [modeles, hypotheses])
  const enCours = (motos.donnees ?? []).filter((x) => x.statut !== 'Vendue' && x.statut !== 'Abandonnée').slice(0, 6)

  const heure = new Date().getHours()
  return (
    <>
      <EnTetePage titre={`${heure < 18 ? 'Bonjour' : 'Bonsoir'} ${moi ? prenom(moi.nom) : ''}`} sousTitre={new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} actions={<Bouton variante="principal" icone={Search} onClick={() => naviguer('/rechercher')}>Chercher une moto</Bouton>} />
      <div className="space-y-5 p-8">
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <Chiffre libelle="Marge réalisée" valeur={euros(chiffres.marge)} detail={`${chiffres.vendues} moto${chiffres.vendues > 1 ? 's' : ''} vendue${chiffres.vendues > 1 ? 's' : ''}`} couleur={chiffres.marge >= 0 ? 'var(--succes)' : 'var(--danger)'} />
          <Chiffre libelle="Capital immobilisé" valeur={euros(chiffres.engage)} detail={`${chiffres.detenues} moto${chiffres.detenues > 1 ? 's' : ''} en stock`} />
          <Chiffre libelle="Trésorerie disponible" valeur={euros(chiffres.libre)} detail={`sur un budget de ${euros(hypotheses.budget)}`} couleur={chiffres.libre < 0 ? 'var(--danger)' : undefined} />
          <Chiffre libelle="Annonces relevées" valeur={chiffres.annonces30} detail={`ces 30 derniers jours · ${chiffres.annoncesTotal} au total`} />
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.25fr_1fr]">
          <Carte titre="Activité de l’équipe" icone={Activity}>
            {fil.erreur ? <MessageErreur message={fil.erreur} /> : !fil.donnees ? <Chargement /> : fil.donnees.length === 0 ? (
              <EtatVide icone={Activity} titre="Rien pour l’instant" texte="Les annonces enregistrées, les recherches et les motos de chacun apparaîtront ici, en direct." />
            ) : (
              <ul className="-mx-2">
                {fil.donnees.map((a) => (
                  <li key={a.id}>
                    <button
                      onClick={() => a.lien && (a.lien.startsWith('https://') ? void av().lien(a.lien) : naviguer(a.lien))}
                      className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left hover:bg-surface-2"
                    >
                      <Avatar email={a.qui} nom={nomDe(a.qui)} taille={26} />
                      <span className="min-w-0 flex-1 text-[13px] leading-snug">
                        <b className="font-semibold">{nomDe(a.qui)}</b> <span className="text-texte-2">{a.texte}</span>
                        <span className="block text-[11.5px] text-texte-3">{depuis(a.quand)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Carte>
          <div className="space-y-5">
            <Carte titre="Motos en cours" icone={Bike} action={<Link to="/motos" className="text-[12.5px] text-accent">Tout voir</Link>}>
              {!motos.donnees ? <Chargement /> : enCours.length === 0 ? (
                <p className="text-[13px] text-texte-3">Aucune moto en cours. Analysez une annonce depuis une fiche modèle, puis « Ajouter à nos motos ».</p>
              ) : (
                <ul className="divide-y divide-ligne">
                  {enCours.map((x) => (
                    <li key={x.id}>
                      <Link to={`/motos?id=${x.id}`} className="flex items-center gap-3 py-2">
                        <span className="size-2 rounded-full" style={{ background: COULEURS_STATUT_MOTO[x.statut] }} />
                        <span className="min-w-0 flex-1 truncate text-[13px]"><b className="font-medium">{x.nom || modele(x.modele_id)?.nom || 'Moto'}</b> <span className="text-texte-3">{[x.annee, x.km ? km(x.km) : null].filter(Boolean).join(' · ')}</span></span>
                        <span className="text-[12px] text-texte-3">{x.statut}</span>
                        <Avatar email={x.responsable} nom={nomDe(x.responsable)} taille={20} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Carte>
            <Carte titre="Modèles les plus rentables" icone={TrendingUp} action={<Link to="/modeles" className="text-[12.5px] text-accent">Modèles</Link>}>
              <ul className="divide-y divide-ligne">
                {opportunites.map(({ m, p }) => (
                  <li key={m.id}>
                    <Link to={`/modeles/${m.id}`} className="flex items-center gap-3 py-2 text-[13px]">
                      <Sparkles size={14} className="text-alerte" />
                      <span className="flex-1 font-medium">{m.nom}</span>
                      <span className="text-texte-3">achat ≤ {euros(Math.round(p.achat / 100) * 100)}</span>
                      <span className="w-20 text-right font-semibold tabular-nums text-succes">+{euros(p.marge)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Carte>
            <Carte titre="Base d’annonces" icone={Database} action={<Link to="/annonces" className="text-[12.5px] text-accent">Ouvrir</Link>}>
              <p className="text-[13px] leading-relaxed text-texte-2">
                Chaque annonce enregistrée reste dans la base, même vendue ou retirée : c’est l’historique des prix réels du marché. Pour en ajouter, ouvrez Leboncoin depuis une fiche modèle et cliquez sur « Enregistrer cette annonce ».
              </p>
            </Carte>
          </div>
        </div>
      </div>
    </>
  )
}
