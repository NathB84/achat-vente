// État commun de l'application : connexion, membres de l'équipe, modèles et hypothèses de calcul.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Hypotheses, Membre, Modele } from '@shared/types'
import { HYPOTHESES_DEFAUT } from '@shared/types'
import { prenom } from '@shared/format'
import { av, type ConfigAv } from './av'
import { ecouterChangements, initialiserBase, suivrePresence, lireHypotheses, listerMembres, listerModeles, rejoindreEquipe, sb, semerModeles } from './base'
import { signalerChangement, useSurChangement } from './donnees'

type Etat = 'demarrage' | 'configuration' | 'connexion' | 'invitation' | 'pret' | 'erreur'

interface ContexteEquipe {
  etat: Etat
  erreur: string | null
  config: ConfigAv | null
  session: Session | null
  moi: Membre | null
  membres: Membre[]
  /** E-mails (en minuscules) des membres qui ont l'application ouverte en ce moment. */
  enLigne: string[]
  modeles: Modele[]
  hypotheses: Hypotheses
  nomDe: (email: string | null | undefined) => string
  modele: (id: string | null | undefined) => Modele | undefined
  configurer: (url: string, cle: string) => Promise<void>
  reessayer: () => void
  rechargerModeles: () => Promise<void>
  setHypotheses: (h: Hypotheses) => void
}

const Ctx = createContext<ContexteEquipe>(null as unknown as ContexteEquipe)
export const useEquipe = () => useContext(Ctx)

export function FournisseurEquipe({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<Etat>('demarrage')
  const [erreur, setErreur] = useState<string | null>(null)
  const [config, setConfig] = useState<ConfigAv | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [membres, setMembres] = useState<Membre[]>([])
  const [enLigne, setEnLigne] = useState<string[]>([])
  const [modeles, setModeles] = useState<Modele[]>([])
  const [hypotheses, setHypotheses] = useState<Hypotheses>(HYPOTHESES_DEFAUT)
  const [essai, setEssai] = useState(0)

  // 1. Configuration de la base
  useEffect(() => {
    void av().config().then((c) => {
      setConfig(c)
      if (!c.supabaseUrl || !c.supabaseCle) return setEtat('configuration')
      initialiserBase(c.supabaseUrl, c.supabaseCle)
      void sb().auth.getSession().then(({ data }) => {
        setSession(data.session)
        if (!data.session) setEtat('connexion')
      })
      sb().auth.onAuthStateChange((_e, s) => {
        setSession(s)
        if (!s) setEtat('connexion')
      })
    })
  }, [])

  // 2. Une fois connecté : appartenance à l'équipe, puis chargement des données communes
  useEffect(() => {
    if (!session) return
    let annule = false
    ;(async () => {
      try {
        const nom = (session.user.user_metadata?.nom as string | undefined) ?? ''
        const membre = await rejoindreEquipe(nom)
        if (annule) return
        if (!membre) return setEtat('invitation')
        await semerModeles()
        const [m, mo, h] = await Promise.all([listerMembres(), listerModeles(), lireHypotheses()])
        if (annule) return
        setMembres(m)
        setModeles(mo)
        setHypotheses(h)
        setEtat('pret')
      } catch (e) {
        if (annule) return
        setErreur((e as Error).message)
        setEtat('erreur')
      }
    })()
    return () => {
      annule = true
    }
  }, [session, essai])

  // 3. Temps réel
  useEffect(() => {
    if (etat !== 'pret') return
    return ecouterChangements(signalerChangement)
  }, [etat])

  // 4. Présence : qui est connecté en même temps
  const monEmail = session?.user.email?.toLowerCase() ?? ''
  const monNom = membres.find((m) => m.email.toLowerCase() === monEmail)?.nom ?? ''
  useEffect(() => {
    if (etat !== 'pret' || !monEmail) return
    return suivrePresence({ email: monEmail, nom: monNom }, setEnLigne)
  }, [etat, monEmail, monNom])

  const rechargerModeles = useCallback(async () => setModeles(await listerModeles()), [])
  useSurChangement(['modeles'], () => void rechargerModeles())
  useSurChangement(['membres'], () => void listerMembres().then(setMembres))
  useSurChangement(['reglages'], () => void lireHypotheses().then(setHypotheses))

  const valeur = useMemo<ContexteEquipe>(() => {
    const email = session?.user.email?.toLowerCase()
    const moi = membres.find((m) => m.email.toLowerCase() === email) ?? null
    return {
      etat,
      erreur,
      config,
      session,
      moi,
      membres,
      enLigne,
      modeles,
      hypotheses,
      nomDe: (e) => (e ? (membres.find((m) => m.email.toLowerCase() === e.toLowerCase())?.nom ?? prenom(e)) : '—'),
      modele: (id) => (id ? modeles.find((m) => m.id === id) : undefined),
      configurer: async (url, cle) => {
        await av().ecrireConfig({ supabaseUrl: url.trim(), supabaseCle: cle.trim() })
        location.reload()
      },
      reessayer: () => {
        setEtat('demarrage')
        setEssai((x) => x + 1)
      },
      rechargerModeles,
      setHypotheses
    }
  }, [etat, erreur, config, session, membres, enLigne, modeles, hypotheses, rechargerModeles])

  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>
}
