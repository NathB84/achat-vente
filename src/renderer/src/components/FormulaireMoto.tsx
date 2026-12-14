import { useEffect, useState } from 'react'
import { OptionsModeles } from './FicheVehicule'
import { avecCatalogue } from '@shared/catalogue'
import { Trash2 } from 'lucide-react'
import { margeMoto } from '@shared/calculs'
import { euros } from '@shared/format'
import { STATUTS_MOTO, type Moto } from '@shared/types'
import { enregistrerMoto, supprimerMoto } from '../lib/base'
import { useEquipe } from '../lib/equipe'
import { useToast } from '../lib/toast'
import { Bouton, Champ, Modale, Selection, ZoneTexte, useConfirmation } from './ui'
import { ChampNombre } from './communs'

export type BrouillonMoto = Partial<Moto>

/** Création ou modification d'une moto (achat, frais, revente). */
export function FormulaireMoto({ moto, onFermer }: { moto: BrouillonMoto | null; onFermer: () => void }) {
  const { modeles, membres } = useEquipe()
  const { afficher } = useToast()
  const { confirmer, element } = useConfirmation()
  const [m, setM] = useState<BrouillonMoto>({})
  const [envoi, setEnvoi] = useState(false)
  useEffect(() => setM(moto ? { statut: 'Repérée', ...moto } : {}), [moto])
  const maj = (p: Partial<Moto>) => setM((x) => ({ ...x, ...p }))
  const enregistrer = async () => {
    if (!m.modele_id && !m.nom?.trim()) return afficher('erreur', 'Choisissez un modèle ou donnez un nom.')
    setEnvoi(true)
    try {
      await enregistrerMoto({ ...m, nom: m.nom?.trim() || null, url: m.url?.trim() || null, notes: m.notes?.trim() || null })
      afficher('succes', m.id ? 'Moto modifiée' : 'Moto ajoutée')
      onFermer()
    } catch (e) {
      afficher('erreur', (e as Error).message)
    } finally {
      setEnvoi(false)
    }
  }
  const supprimer = async () => {
    if (!m.id || !(await confirmer('Supprimer cette moto ?', 'Elle disparaîtra aussi chez votre associé. Préférez « Abandonnée » pour garder une trace.', 'Supprimer', true))) return
    await supprimerMoto(m.id)
    afficher('succes', 'Moto supprimée')
    onFermer()
  }
  return (
    <Modale
      ouverte={!!moto}
      titre={m.id ? 'Modifier la moto' : 'Nouvelle moto'}
      onFermer={onFermer}
      large
      pied={
        <>
          {m.id && <Bouton variante="discret" icone={Trash2} className="mr-auto text-danger!" onClick={() => void supprimer()}>Supprimer</Bouton>}
          <Bouton onClick={onFermer}>Annuler</Bouton>
          <Bouton variante="principal" disabled={envoi} onClick={() => void enregistrer()}>Enregistrer</Bouton>
        </>
      }
    >
      <div className="grid grid-cols-3 gap-3">
        <Selection libelle="Modèle" value={m.modele_id ?? ''} onChange={(e) => maj({ modele_id: e.target.value || null })}>
          <option value="">Autre (désignation libre)</option>
          <OptionsModeles modeles={avecCatalogue(modeles)} />
        </Selection>
        <Champ libelle="Désignation" placeholder="ex. MT-07 bleue de Lyon" value={m.nom ?? ''} onChange={(e) => maj({ nom: e.target.value })} />
        <Selection libelle="Statut" value={m.statut} onChange={(e) => maj({ statut: e.target.value as Moto['statut'] })}>
          {STATUTS_MOTO.map((s) => <option key={s}>{s}</option>)}
        </Selection>
        <ChampNombre libelle="Année" valeur={m.annee} onChange={(v) => maj({ annee: v })} />
        <ChampNombre libelle="Kilométrage" unite="km" valeur={m.km} onChange={(v) => maj({ km: v })} />
        <Selection libelle="Suivie par" value={m.responsable ?? ''} onChange={(e) => maj({ responsable: e.target.value || null })}>
          <option value="">Personne</option>
          {membres.map((x) => <option key={x.email} value={x.email}>{x.nom}</option>)}
        </Selection>
        <ChampNombre libelle="Prix d’achat" unite="€" valeur={m.prix_achat} onChange={(v) => maj({ prix_achat: v })} />
        <ChampNombre libelle="Frais (carte grise, pièces…)" unite="€" valeur={m.frais} onChange={(v) => maj({ frais: v })} />
        <ChampNombre libelle={m.statut === 'Vendue' ? 'Prix de vente' : 'Prix de vente visé'} unite="€" valeur={m.prix_vente} onChange={(v) => maj({ prix_vente: v })} />
        <Champ libelle="Date d’achat" type="date" value={m.date_achat ?? ''} onChange={(e) => maj({ date_achat: e.target.value || null })} />
        <Champ libelle="Date de vente" type="date" value={m.date_vente ?? ''} onChange={(e) => maj({ date_vente: e.target.value || null })} />
        <div className="flex flex-col justify-end pb-2 text-right">
          <span className="text-[12px] text-texte-3">Marge {m.statut === 'Vendue' ? 'réalisée' : 'estimée'}</span>
          <span className={`text-[18px] font-semibold tabular-nums ${margeMoto({ prix_vente: m.prix_vente ?? null, prix_achat: m.prix_achat ?? null, frais: m.frais ?? null }) >= 0 ? 'text-succes' : 'text-danger'}`}>{euros(margeMoto({ prix_vente: m.prix_vente ?? null, prix_achat: m.prix_achat ?? null, frais: m.frais ?? null }))}</span>
        </div>
      </div>
      <Champ className="mt-3" libelle="Lien de l’annonce" type="url" value={m.url ?? ''} onChange={(e) => maj({ url: e.target.value })} />
      <ZoneTexte className="mt-3" libelle="Notes" value={m.notes ?? ''} onChange={(e) => maj({ notes: e.target.value })} />
      {element}
    </Modale>
  )
}
