import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { cvDepuisCc, normaliser } from '@shared/calculs'
import type { Modele } from '@shared/types'
import { enregistrerModele, supprimerModele } from '../lib/base'
import { useEquipe } from '../lib/equipe'
import { useToast } from '../lib/toast'
import { Bouton, Case, Champ, Modale, Selection, ZoneTexte, useConfirmation } from './ui'
import { ChampNombre } from './communs'

const lignes = (t: string) => t.split('\n').map((x) => x.trim()).filter(Boolean)

/** Création ou modification d'une fiche modèle (partagée avec l'équipe). */
export function FormulaireModele({ modele, onFermer, onEnregistre }: { modele: Partial<Modele> | null; onFermer: () => void; onEnregistre?: (id: string) => void }) {
  const { modeles, rechargerModeles } = useEquipe()
  const { afficher } = useToast()
  const { confirmer, element } = useConfirmation()
  const [m, setM] = useState<Partial<Modele>>({})
  const [textes, setTextes] = useState({ risques: '', a_verifier: '', plus_values: '' })
  useEffect(() => {
    const an = new Date().getFullYear()
    setM(modele ? { a2: false, liquidite: 2, annee_min: an - 10, annee_max: an - 1, suivi: true, ...modele } : {})
    setTextes({ risques: (modele?.risques ?? []).join('\n'), a_verifier: (modele?.a_verifier ?? []).join('\n'), plus_values: (modele?.plus_values ?? []).join('\n') })
  }, [modele])
  const maj = (p: Partial<Modele>) => setM((x) => ({ ...x, ...p }))
  const nouveau = !modele?.id
  const enregistrer = async () => {
    if (!m.nom?.trim() || !m.prix_min || !m.prix_max || !m.annee_min || !m.annee_max) return afficher('erreur', 'Nom, fourchette de prix et années sont nécessaires.')
    if (m.prix_min >= m.prix_max) return afficher('erreur', 'Le prix bas doit être inférieur au prix haut.')
    let id = m.id
    if (!id) {
      const base = normaliser(m.nom).slice(0, 24) || 'modele'
      id = base
      for (let i = 2; modeles.some((x) => x.id === id); i++) id = `${base}${i}`
    }
    try {
      await enregistrerModele({
        ...(m as Modele),
        id,
        nom: m.nom.trim(),
        marque: m.marque?.trim() || m.nom.trim().split(' ')[0],
        recherche: m.recherche?.trim() || m.nom.trim().split(' ').slice(1).join(' ') || m.nom.trim(),
        risques: lignes(textes.risques),
        a_verifier: lignes(textes.a_verifier),
        plus_values: lignes(textes.plus_values)
      })
      await rechargerModeles()
      afficher('succes', nouveau ? 'Fiche créée' : 'Fiche enregistrée')
      onEnregistre?.(id)
      onFermer()
    } catch (e) {
      afficher('erreur', (e as Error).message)
    }
  }
  const supprimer = async () => {
    if (!m.id || !(await confirmer(`Supprimer la fiche ${m.nom} ?`, 'Les annonces et motos rattachées sont conservées, sans modèle. Pour simplement ne plus la voir, décochez « Suivi ».', 'Supprimer', true))) return
    await supprimerModele(m.id)
    await rechargerModeles()
    onFermer()
  }
  return (
    <Modale
      ouverte={!!modele}
      titre={nouveau ? 'Nouvelle fiche modèle' : `Modifier ${m.nom ?? ''}`}
      onFermer={onFermer}
      large
      pied={
        <>
          {!nouveau && <Bouton variante="discret" icone={Trash2} className="mr-auto text-danger!" onClick={() => void supprimer()}>Supprimer</Bouton>}
          <Bouton onClick={onFermer}>Annuler</Bouton>
          <Bouton variante="principal" onClick={() => void enregistrer()}>Enregistrer</Bouton>
        </>
      }
    >
      <div className="grid grid-cols-3 gap-3">
        <Champ libelle="Nom" placeholder="Yamaha Tracer 7" value={m.nom ?? ''} onChange={(e) => maj({ nom: e.target.value })} className="col-span-2" />
        <Champ libelle="Marque" placeholder="Yamaha" value={m.marque ?? ''} onChange={(e) => maj({ marque: e.target.value })} />
        <Champ libelle="Termes de recherche Leboncoin" placeholder="tracer 7" value={m.recherche ?? ''} onChange={(e) => maj({ recherche: e.target.value })} aide="Aussi utilisés pour rattacher les annonces à ce modèle." />
        <Champ libelle="Catégorie" placeholder="Roadster, trail…" value={m.segment ?? ''} onChange={(e) => maj({ segment: e.target.value })} />
        <Champ libelle="Années de production" placeholder="2016 →" value={m.annees ?? ''} onChange={(e) => maj({ annees: e.target.value })} />
        <ChampNombre libelle="Cylindrée" unite="cm³" valeur={m.cc} onChange={(v) => maj({ cc: v })} aide={m.cc ? `≈ ${cvDepuisCc(m.cc)} CV fiscaux` : undefined} />
        <ChampNombre libelle="CV fiscaux (si connus)" valeur={m.cv} onChange={(v) => maj({ cv: v })} />
        <Selection libelle="Facilité de revente" value={m.liquidite ?? 2} onChange={(e) => maj({ liquidite: Number(e.target.value) })}>
          <option value={1}>Lente</option>
          <option value={2}>Normale</option>
          <option value={3}>Rapide</option>
        </Selection>
        <ChampNombre libelle="Prix bas (modèle ancien)" unite="€" valeur={m.prix_min} onChange={(v) => maj({ prix_min: v ?? undefined })} />
        <ChampNombre libelle="Prix haut (modèle récent)" unite="€" valeur={m.prix_max} onChange={(v) => maj({ prix_max: v ?? undefined })} />
        <div className="grid grid-cols-2 gap-2">
          <ChampNombre libelle="Année basse" valeur={m.annee_min} onChange={(v) => maj({ annee_min: v ?? undefined })} />
          <ChampNombre libelle="Année haute" valeur={m.annee_max} onChange={(v) => maj({ annee_max: v ?? undefined })} />
        </div>
      </div>
      <div className="mt-3 flex gap-6">
        <Case libelle="Version A2 possible" checked={!!m.a2} onChange={(v) => maj({ a2: v })} />
        <Case libelle="Suivi (affiché dans Rechercher et au tableau de bord)" checked={m.suivi ?? true} onChange={(v) => maj({ suivi: v })} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <ZoneTexte libelle="Risques connus (un par ligne)" rows={6} value={textes.risques} onChange={(e) => setTextes((t) => ({ ...t, risques: e.target.value }))} />
        <ZoneTexte libelle="À contrôler sur place" rows={6} value={textes.a_verifier} onChange={(e) => setTextes((t) => ({ ...t, a_verifier: e.target.value }))} />
        <ZoneTexte libelle="Accessoires qui valorisent" rows={6} value={textes.plus_values} onChange={(e) => setTextes((t) => ({ ...t, plus_values: e.target.value }))} />
      </div>
      {element}
    </Modale>
  )
}
