import { useCallback, useEffect, useRef, useState } from 'react'

/** Changements reçus en direct (de cet ordinateur ou du collègue) : les vues concernées se rechargent. */
const abonnes = new Set<(table: string) => void>()
export function signalerChangement(table: string) {
  for (const a of abonnes) a(table)
}
export function useSurChangement(tables: string[], rappel: () => void) {
  const ref = useRef(rappel)
  ref.current = rappel
  const cle = tables.join(',')
  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout> | undefined
    const f = (t: string) => {
      if (!cle.split(',').includes(t)) return
      clearTimeout(minuteur)
      minuteur = setTimeout(() => ref.current(), 250)
    }
    abonnes.add(f)
    return () => {
      clearTimeout(minuteur)
      abonnes.delete(f)
    }
  }, [cle])
}

/** Charge une donnée, la recharge quand une des tables change. */
export function useDonnees<T>(charger: () => Promise<T>, tables: string[], deps: unknown[] = []) {
  const [donnees, setDonnees] = useState<T | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [chargement, setChargement] = useState(true)
  const ref = useRef(charger)
  ref.current = charger
  const recharger = useCallback(async () => {
    try {
      setDonnees(await ref.current())
      setErreur(null)
    } catch (e) {
      setErreur((e as Error).message)
    } finally {
      setChargement(false)
    }
  }, [])
  useEffect(() => {
    setChargement(true)
    void recharger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useSurChangement(tables, recharger)
  return { donnees, erreur, chargement, recharger, setDonnees }
}
