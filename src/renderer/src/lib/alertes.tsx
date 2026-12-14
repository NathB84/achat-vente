// Alertes de l'équipe : calculées en direct depuis la base commune. « Vu » est propre à chaque associé (gardé sur son ordinateur).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { calculerAlertes, type Alerte } from '@shared/alertes'
import { av } from './av'
import { listerAnnonces, listerMotos, listerPrix } from './base'
import { useDonnees } from './donnees'
import { useEquipe } from './equipe'

interface ContexteAlertes {
  alertes: Alerte[]
  nonVues: Alerte[]
  estVue: (id: string) => boolean
  marquerVue: (id: string) => void
  toutMarquerVu: () => void
  chargement: boolean
}
const Ctx = createContext<ContexteAlertes>(null as unknown as ContexteAlertes)
export const useAlertes = () => useContext(Ctx)

export function FournisseurAlertes({ children }: { children: ReactNode }) {
  const naviguer = useNavigate()
  const { modeles, hypotheses, session } = useEquipe()
  const annonces = useDonnees(listerAnnonces, ['annonces'])
  const prix = useDonnees(listerPrix, ['annonces_prix', 'annonces'])
  const motos = useDonnees(listerMotos, ['motos'])
  const cle = `av-alertes-vues:${session?.user.email?.toLowerCase() ?? ''}`
  const [vues, setVues] = useState<Set<string>>(() => new Set(JSON.parse(localStorage.getItem(cle) || '[]') as string[]))
  const [horloge, setHorloge] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setHorloge(Date.now()), 3600_000) // les motos qui traînent : revu toutes les heures
    return () => clearInterval(t)
  }, [])

  const pret = !!(annonces.donnees && prix.donnees && motos.donnees)
  const alertes = useMemo(
    () => (pret ? calculerAlertes({ annonces: annonces.donnees!, prix: prix.donnees!, motos: motos.donnees!, modeles, hypotheses, maintenant: horloge }) : []),
    [pret, annonces.donnees, prix.donnees, motos.donnees, modeles, hypotheses, horloge]
  )
  const nonVues = useMemo(() => alertes.filter((a) => !vues.has(a.id)), [alertes, vues])

  const enregistrer = useCallback(
    (s: Set<string>) => {
      // On ne garde que les identifiants encore utiles, pour que la liste ne grossisse pas indéfiniment.
      const utiles = new Set(alertes.map((a) => a.id))
      const garde = [...s].filter((id) => utiles.has(id))
      localStorage.setItem(cle, JSON.stringify(garde))
      setVues(new Set(garde))
    },
    [alertes, cle]
  )
  const marquerVue = useCallback((id: string) => enregistrer(new Set([...vues, id])), [enregistrer, vues])
  const toutMarquerVu = useCallback(() => enregistrer(new Set([...vues, ...alertes.map((a) => a.id)])), [enregistrer, vues, alertes])

  // Notification du système pour chaque nouvelle alerte apparue pendant que l'application est ouverte
  const connues = useRef<Set<string> | null>(null)
  useEffect(() => {
    if (!pret) return
    if (connues.current) {
      const nouvelles = nonVues.filter((a) => !connues.current!.has(a.id))
      for (const a of nouvelles.slice(0, 3)) {
        const n = new Notification(a.titre, { body: a.detail, silent: false })
        n.onclick = () => {
          void av().premierPlan()
          naviguer(a.lien)
        }
      }
    }
    connues.current = new Set(alertes.map((a) => a.id))
  }, [pret, alertes, nonVues, naviguer])

  useEffect(() => void av().pastille(nonVues.length), [nonVues.length])

  const valeur = useMemo<ContexteAlertes>(() => ({ alertes, nonVues, estVue: (id) => vues.has(id), marquerVue, toutMarquerVu, chargement: !pret }), [alertes, nonVues, vues, marquerVue, toutMarquerVu, pret])
  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>
}
