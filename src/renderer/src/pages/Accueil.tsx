// Écrans avant l'application : connexion à la base, compte, invitation dans l'équipe.
import { useState, type ReactNode } from 'react'
import { Bike, LogOut, RefreshCw, UserPlus } from 'lucide-react'
import { Bouton, Champ, Chargement, Segments } from '../components/ui'
import { sb, traduireErreur } from '../lib/base'
import { useEquipe } from '../lib/equipe'

function Cadre({ titre, texte, children }: { titre: string; texte?: ReactNode; children: ReactNode }) {
  return (
    <div className="zone-glisser fond-halo flex h-full items-center justify-center bg-fond p-6">
      <div className="anim-apparition w-full max-w-[420px] rounded-[24px] border border-ligne bg-surface p-8 shadow-flottant">
        <span className="mb-5 flex size-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#ff9f0a] to-[#ff375f] text-white shadow-sm"><Bike size={26} /></span>
        <h1 className="text-[20px] font-semibold tracking-tight">{titre}</h1>
        {texte && <p className="mt-1.5 text-[13px] leading-relaxed text-texte-3">{texte}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}

export function Accueil({ children }: { children: ReactNode }) {
  const e = useEquipe()
  if (e.etat === 'pret') return <>{children}</>
  if (e.etat === 'demarrage' || (e.etat !== 'configuration' && e.etat !== 'connexion' && e.etat !== 'invitation' && e.etat !== 'erreur')) return <div className="flex h-full items-center justify-center bg-fond"><Chargement /></div>
  if (e.etat === 'configuration') return <Configuration />
  if (e.etat === 'connexion') return <Connexion />
  if (e.etat === 'invitation')
    return (
      <Cadre titre="Presque prêt" texte={<>Votre compte <b>{e.session?.user.email}</b> est créé, mais il ne fait pas encore partie de l’équipe. Demandez à votre associé de l’ajouter dans Réglages › Équipe, puis cliquez sur Réessayer.</>}>
        <div className="flex gap-2">
          <Bouton variante="principal" icone={RefreshCw} onClick={e.reessayer}>Réessayer</Bouton>
          <Bouton icone={LogOut} onClick={() => void sb().auth.signOut()}>Changer de compte</Bouton>
        </div>
      </Cadre>
    )
  return (
    <Cadre titre="Connexion à la base impossible" texte={e.erreur ?? undefined}>
      <div className="flex gap-2">
        <Bouton variante="principal" icone={RefreshCw} onClick={e.reessayer}>Réessayer</Bouton>
        <Bouton icone={LogOut} onClick={() => void sb().auth.signOut()}>Se déconnecter</Bouton>
      </div>
    </Cadre>
  )
}

function Configuration() {
  const { configurer, config } = useEquipe()
  const [url, setUrl] = useState(config?.supabaseUrl ?? '')
  const [cle, setCle] = useState(config?.supabaseCle ?? '')
  const ok = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url.trim()) && cle.trim().length > 30
  return (
    <Cadre titre="Relier la base de l’équipe" texte="À faire une seule fois. Les deux valeurs se trouvent dans Supabase, rubrique Project Settings › API.">
      <form className="space-y-3" onSubmit={(ev) => { ev.preventDefault(); if (ok) void configurer(url, cle) }}>
        <Champ libelle="Adresse du projet (Project URL)" placeholder="https://xxxx.supabase.co" value={url} onChange={(ev) => setUrl(ev.target.value)} />
        <Champ libelle="Clé publique (anon / publishable)" value={cle} onChange={(ev) => setCle(ev.target.value)} />
        <Bouton variante="principal" type="submit" disabled={!ok} className="mt-2 w-full">Continuer</Bouton>
      </form>
    </Cadre>
  )
}

function Connexion() {
  const [mode, setMode] = useState<'connexion' | 'creation'>('connexion')
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [nom, setNom] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const valider = async () => {
    setErreur(null)
    setInfo(null)
    setEnvoi(true)
    try {
      if (mode === 'connexion') {
        const { error } = await sb().auth.signInWithPassword({ email: email.trim(), password: motDePasse })
        if (error) throw error
      } else {
        const { data, error } = await sb().auth.signUp({ email: email.trim(), password: motDePasse, options: { data: { nom: nom.trim() } } })
        if (error) throw error
        if (!data.session) setInfo('Compte créé. Ouvrez l’e-mail de confirmation reçu, puis connectez-vous ici.')
      }
    } catch (e) {
      setErreur(traduireErreur((e as Error).message))
    } finally {
      setEnvoi(false)
    }
  }
  return (
    <Cadre titre={mode === 'connexion' ? 'Bonjour' : 'Créer mon compte'} texte={mode === 'connexion' ? 'Connectez-vous pour retrouver les annonces et les motos de l’équipe.' : 'Utilisez l’e-mail que votre associé a ajouté à l’équipe.'}>
      <div className="mb-4"><Segments valeur={mode} onChange={setMode} options={[{ id: 'connexion', libelle: 'Se connecter' }, { id: 'creation', libelle: 'Créer un compte', icone: UserPlus }]} /></div>
      <form className="space-y-3" onSubmit={(ev) => { ev.preventDefault(); void valider() }}>
        {mode === 'creation' && <Champ libelle="Prénom" value={nom} onChange={(ev) => setNom(ev.target.value)} autoFocus />}
        <Champ libelle="E-mail" type="email" autoComplete="email" value={email} onChange={(ev) => setEmail(ev.target.value)} autoFocus={mode === 'connexion'} />
        <Champ libelle="Mot de passe" type="password" autoComplete={mode === 'connexion' ? 'current-password' : 'new-password'} value={motDePasse} onChange={(ev) => setMotDePasse(ev.target.value)} aide={mode === 'creation' ? 'Au moins 6 caractères.' : undefined} />
        {erreur && <p role="alert" className="text-[12.5px] text-danger">{erreur}</p>}
        {info && <p className="text-[12.5px] text-succes">{info}</p>}
        <Bouton variante="principal" type="submit" disabled={envoi || !email || motDePasse.length < 6 || (mode === 'creation' && !nom.trim())} className="mt-2 w-full">
          {mode === 'connexion' ? 'Se connecter' : 'Créer mon compte'}
        </Bouton>
      </form>
    </Cadre>
  )
}
