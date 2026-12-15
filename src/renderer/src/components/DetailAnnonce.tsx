import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bike, Gauge, Trash2 } from 'lucide-react'
import { analyserAnnonce, LIBELLES_VERDICT } from '@shared/calculs'
import { dateFr, euros } from '@shared/format'
import { STATUTS_ANNONCE, type Annonce, type PrixReleve } from '@shared/types'
import { changerStatutAnnonce, historiquePrix, modifierAnnonce, supprimerAnnonce } from '../lib/base'
import { useEquipe } from '../lib/equipe'
import { useToast } from '../lib/toast'
import { Bouton, Champ, Modale, Segments, Selection, ZoneTexte, useConfirmation } from './ui'
import { ChampNombre, LienExterne } from './communs'
import type { BrouillonMoto } from './FormulaireMoto'
import { FicheVehicule, OptionsModeles } from './FicheVehicule'
import { Deplacement } from './Deplacement'
import { avecCatalogue } from '@shared/catalogue'
import { modeleDepuisTitre } from '@shared/calculs'

/** Fiche d'une annonce de la base : statut, prix successifs, rattachement au modèle, analyse. */
export function DetailAnnonce({ annonce, onFermer, onNouvelleMoto }: { annonce: Annonce | null; onFermer: () => void; onNouvelleMoto: (m: BrouillonMoto) => void }) {
  const naviguer = useNavigate()
  const { modeles, hypotheses, nomDe } = useEquipe()
  const tous = useMemo(() => avecCatalogue(modeles), [modeles])
  const { afficher } = useToast()
  const { confirmer, element } = useConfirmation()
  const [a, setA] = useState<Annonce | null>(null)
  const [prix, setPrix] = useState<PrixReleve[]>([])
  useEffect(() => {
    setA(annonce)
    setPrix([])
    if (annonce) void historiquePrix(annonce.id).then(setPrix).catch(() => {})
  }, [annonce])
  if (!a) return <Modale ouverte={false} titre="" onFermer={onFermer}>{null}</Modale>
  const m = a.modele_id ? tous.find((x) => x.id === a.modele_id) : undefined
  const analyse = m && a.prix ? analyserAnnonce(m, hypotheses, { prix: a.prix, annee: a.annee, km: a.km }) : null
  const maj = (p: Partial<Annonce>) => setA((x) => (x ? { ...x, ...p } : x))
  const enregistrer = async () => {
    try {
      await modifierAnnonce(a.id, { titre: a.titre, modele_id: a.modele_id, prix: a.prix, annee: a.annee, km: a.km, ville: a.ville, notes: a.notes, url: a.url })
      afficher('succes', 'Annonce enregistrée')
      onFermer()
    } catch (e) {
      afficher('erreur', (e as Error).message)
    }
  }
  const statut = async (s: Annonce['statut']) => {
    try {
      setA(await changerStatutAnnonce(a.id, s))
    } catch (e) {
      afficher('erreur', (e as Error).message)
    }
  }
  const supprimer = async () => {
    if (!(await confirmer('Supprimer cette annonce de la base ?', 'Pour garder l’historique du marché, préférez « Vendue » ou « Retirée ». La suppression est définitive, pour toute l’équipe.', 'Supprimer', true))) return
    await supprimerAnnonce(a.id)
    onFermer()
  }
  return (
    <Modale
      ouverte
      large
      titre={a.titre}
      onFermer={onFermer}
      pied={
        <>
          <Bouton variante="discret" icone={Trash2} className="mr-auto text-danger!" onClick={() => void supprimer()}>Supprimer</Bouton>
          <Bouton icone={Bike} onClick={() => { onFermer(); onNouvelleMoto({ modele_id: a.modele_id, nom: m ? null : a.titre, annee: a.annee, km: a.km, prix_achat: analyse ? analyse.achat : a.prix, frais: analyse ? Math.round(analyse.couts) : null, prix_vente: analyse ? Math.round(analyse.revente) : null, url: a.url, annonce_id: a.id, statut: 'Repérée', notes: `Annonce à ${euros(a.prix)}` }) }}>Ajouter à nos motos</Bouton>
          <Bouton variante="principal" onClick={() => void enregistrer()}>Enregistrer</Bouton>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segments valeur={a.statut} onChange={(s) => void statut(s)} options={STATUTS_ANNONCE.map((s) => ({ id: s.id, libelle: s.libelle }))} />
        <p className="text-[12.5px] text-texte-3">
          {a.site ?? 'Saisie'} · vue le {dateFr(a.premiere_vue)} par {nomDe(a.ajoutee_par)} · vérifiée le {dateFr(a.derniere_verif)}
          {a.fin_le ? ` · ${a.statut === 'vendue' ? 'vendue' : 'retirée'} le ${dateFr(a.fin_le)}` : ''} <LienExterne url={a.url}>Ouvrir</LienExterne>
        </p>
      </div>
      <div className="grid grid-cols-4 gap-3">
        <Champ libelle="Titre" value={a.titre} onChange={(e) => maj({ titre: e.target.value })} className="col-span-2" />
        <Selection libelle="Modèle" value={a.modele_id ?? ''} onChange={(e) => maj({ modele_id: e.target.value || null })} className="col-span-2">
          <option value="">Non rattachée</option>
          <OptionsModeles modeles={tous} />
        </Selection>
        <ChampNombre libelle="Prix affiché" unite="€" valeur={a.prix} onChange={(v) => maj({ prix: v })} />
        <ChampNombre libelle="Année" valeur={a.annee} onChange={(v) => maj({ annee: v })} />
        <ChampNombre libelle="Kilométrage" unite="km" valeur={a.km} onChange={(v) => maj({ km: v })} />
        <Champ libelle="Ville" value={a.ville ?? ''} onChange={(e) => maj({ ville: e.target.value || null })} />
      </div>
      <ZoneTexte className="mt-3" libelle="Notes" value={a.notes ?? ''} onChange={(e) => maj({ notes: e.target.value || null })} />
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-2xl bg-surface-2/60 p-4">
          <p className="mb-2 text-[12px] font-semibold text-texte-3">Prix successifs</p>
          {prix.length === 0 ? <p className="text-[12.5px] text-texte-3">Un seul prix connu.</p> : (
            <ul className="space-y-1 text-[13px]">
              {prix.map((p, i) => (
                <li key={p.id} className="flex justify-between">
                  <span className="text-texte-2">{dateFr(p.releve_le)} · {nomDe(p.par)}</span>
                  <span className="tabular-nums">{euros(p.prix)}{i > 0 && <span className={p.prix < prix[i - 1].prix ? 'ml-2 text-succes' : 'ml-2 text-danger'}>{p.prix < prix[i - 1].prix ? '↓' : '↑'} {euros(Math.abs(p.prix - prix[i - 1].prix))}</span>}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl bg-surface-2/60 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-texte-3"><Gauge size={13} /> Analyse</p>
          {!analyse ? <p className="text-[12.5px] text-texte-3">Rattachez l’annonce à un modèle pour l’analyser.</p> : (
            <>
              <p className={`text-[15px] font-semibold ${analyse.verdict === 'bonne' ? 'text-succes' : analyse.verdict === 'juste' ? 'text-alerte' : 'text-danger'}`}>{LIBELLES_VERDICT[analyse.verdict]} · {analyse.marge >= 0 ? '+' : ''}{euros(analyse.marge)}</p>
              <p className="mt-1 text-[12.5px] text-texte-2">Revente estimée {euros(analyse.revente)}, achat max {euros(analyse.achatMax)} pour {euros(hypotheses.marge_visee)} de marge.</p>
              <button className="mt-2 text-[12.5px] text-accent" onClick={() => { onFermer(); naviguer(`/modeles/${m!.id}`) }}>Voir la fiche {m!.nom}</button>
            </>
          )}
        </div>
      </div>
      <div className="mt-4"><Deplacement lieu={a.ville} marge={analyse?.marge} /></div>
      {m && <div className="mt-4"><FicheVehicule modele={m} hypotheses={hypotheses} /></div>}
      {element}
    </Modale>
  )
}

/** Saisie manuelle d'une annonce (vue ailleurs, au téléphone…). */
export function NouvelleAnnonce({ ouverte, onFermer, onEnregistrer }: { ouverte: boolean; onFermer: () => void; onEnregistrer: (a: Pick<Annonce, 'titre' | 'url' | 'prix' | 'annee' | 'km' | 'ville' | 'modele_id' | 'notes'>) => Promise<void> }) {
  const { modeles, hypotheses } = useEquipe()
  const tous = useMemo(() => avecCatalogue(modeles), [modeles])
  const vide = { titre: '', url: null, prix: null, annee: null, km: null, ville: null, modele_id: null, notes: null }
  const [a, setA] = useState<Pick<Annonce, 'titre' | 'url' | 'prix' | 'annee' | 'km' | 'ville' | 'modele_id' | 'notes'>>(vide)
  useEffect(() => { if (ouverte) setA(vide) }, [ouverte]) // eslint-disable-line react-hooks/exhaustive-deps
  const maj = (p: Partial<typeof a>) => setA((x) => ({ ...x, ...p }))
  // Le modèle se déduit du titre tant qu'on ne l'a pas choisi soi-même
  const [modeleChoisi, setModeleChoisi] = useState(false)
  useEffect(() => { if (ouverte) setModeleChoisi(false) }, [ouverte])
  const changerTitre = (titre: string) => maj(modeleChoisi ? { titre } : { titre, modele_id: modeleDepuisTitre(tous, titre)?.id ?? null })
  const m = a.modele_id ? tous.find((x) => x.id === a.modele_id) : undefined
  return (
    <Modale
      ouverte={ouverte}
      titre="Saisir une annonce"
      onFermer={onFermer}
      large
      pied={<><Bouton onClick={onFermer}>Annuler</Bouton><Bouton variante="principal" disabled={!a.titre.trim() || !a.prix} onClick={() => void onEnregistrer(a)}>Enregistrer</Bouton></>}
    >
      <div className="grid grid-cols-4 gap-3">
        <Champ libelle="Titre" placeholder="Yamaha MT-07 ABS 2019" value={a.titre} onChange={(e) => changerTitre(e.target.value)} className="col-span-2" />
        <Selection libelle="Modèle" value={a.modele_id ?? ''} onChange={(e) => { setModeleChoisi(true); maj({ modele_id: e.target.value || null }) }} className="col-span-2">
          <option value="">Non rattachée</option>
          <OptionsModeles modeles={tous} />
        </Selection>
        <ChampNombre libelle="Prix affiché" unite="€" valeur={a.prix} onChange={(v) => maj({ prix: v })} />
        <ChampNombre libelle="Année" valeur={a.annee} onChange={(v) => maj({ annee: v })} />
        <ChampNombre libelle="Kilométrage" unite="km" valeur={a.km} onChange={(v) => maj({ km: v })} />
        <Champ libelle="Ville" value={a.ville ?? ''} onChange={(e) => maj({ ville: e.target.value || null })} />
      </div>
      <Champ className="mt-3" libelle="Lien de l’annonce" type="url" value={a.url ?? ''} onChange={(e) => maj({ url: e.target.value || null })} />
      <ZoneTexte className="mt-3" libelle="Notes" value={a.notes ?? ''} onChange={(e) => maj({ notes: e.target.value || null })} />
      <div className="mt-4"><Deplacement lieu={a.ville} marge={m && a.prix ? analyserAnnonce(m, hypotheses, { prix: a.prix, annee: a.annee, km: a.km }).marge : null} /></div>
      {m && <div className="mt-4"><FicheVehicule modele={m} hypotheses={hypotheses} /></div>}
    </Modale>
  )
}
