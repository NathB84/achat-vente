import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

type Genre = 'succes' | 'erreur' | 'info'
interface Toast {
  id: number
  genre: Genre
  message: string
  action?: { libelle: string; faire: () => void }
}

const Ctx = createContext<{ afficher: (genre: Genre, message: string, action?: Toast['action']) => void }>({ afficher: () => {} })

export function FournisseurToasts({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const fermer = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const afficher = useCallback(
    (genre: Genre, message: string, action?: Toast['action']) => {
      const id = Date.now() + Math.random()
      setToasts((t) => [...t.slice(-3), { id, genre, message, action }])
      setTimeout(() => fermer(id), genre === 'erreur' ? 7000 : action ? 6000 : 3500)
    },
    [fermer]
  )
  return (
    <Ctx.Provider value={{ afficher }}>
      {children}
      <div className="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.genre === 'erreur' ? 'alert' : 'status'}
            className="verre anim-apparition pointer-events-auto flex max-w-[460px] items-center gap-3 rounded-2xl border border-ligne px-4 py-2.5 shadow-flottant"
          >
            {t.genre === 'succes' && <CheckCircle2 size={17} className="shrink-0 text-succes" />}
            {t.genre === 'erreur' && <AlertCircle size={17} className="shrink-0 text-danger" />}
            {t.genre === 'info' && <Info size={17} className="shrink-0 text-accent" />}
            <span className="text-[13px]">{t.message}</span>
            {t.action && (
              <button
                className="shrink-0 font-medium text-accent hover:underline"
                onClick={() => {
                  t.action!.faire()
                  fermer(t.id)
                }}
              >
                {t.action.libelle}
              </button>
            )}
            <button aria-label="Fermer" className="shrink-0 text-texte-3 hover:text-texte" onClick={() => fermer(t.id)}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export const useToast = () => useContext(Ctx)
