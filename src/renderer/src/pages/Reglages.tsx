import { useEffect, useState } from 'react'
import { geocoder } from '../lib/trajet'
import { Calculator, CheckCircle2, Database, FolderOpen, History, LogOut, RotateCcw, Save, UserMinus, UserPlus, Users } from 'lucide-react'
import { REGIONS } from '@shared/donnees-initiales'
import { dateFr, depuis } from '@shared/format'
import type { Hypotheses, Sauvegarde } from '@shared/types'
import { Bouton, Carte, Champ, EnTetePage, Selection, useConfirmation } from '../components/ui'
import { Avatar, ChampNombre } from '../components/communs'
import { av } from '../lib/av'
import { ajouterMembre, enregistrerHypotheses, exporterTout, importerV1, renommerMembre, restaurer, retirerMembre, sb, type FichierSauvegarde } from '../lib/base'
import { useEquipe } from '../lib/equipe'
import { useToast } from '../lib/toast'
import { useSurChangement } from '../lib/donnees'

export function PageReglages() {
  return (
    <>
      <EnTetePage titre="Réglages" />
      <div className="grid grid-cols-1 gap-5 p-8 xl:grid-cols-2">
        <div className="space-y-5">
          <Equipe />
          <HypothesesCalcul />
        </div>
        <div className="space-y-5">
          <Sauvegardes />
          <RepriseV1 />
          <Connexion />
        </div>
      </div>
    </>
  )
}

function Equipe() {
  const { membres, moi, session } = useEquipe()
  const { afficher } = useToast()
  const { confirmer, element } = useConfirmation()
  const [email, setEmail] = useState('')
  const [nom, setNom] = useState('')
  const [monNom, setMonNom] = useState(moi?.nom ?? '')
  useEffect(() => setMonNom(moi?.nom ?? ''), [moi?.nom])
  const ajouter = async () => {
    try {
      await ajouterMembre(email, nom)
      afficher('succes', `${nom} fait partie de l’équipe. Il peut créer son compte avec ${email}.`)
      setEmail('')
      setNom('')
    } catch (e) {
      afficher('erreur', (e as Error).message)
    }
  }
  return (
    <Carte titre="Équipe" icone={Users}>
      <ul className="divide-y divide-ligne">
        {membres.map((m) => (
          <li key={m.email} className="flex items-center gap-3 py-2.5">
            <Avatar email={m.email} nom={m.nom} taille={30} />
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-medium">{m.nom}{m.email === moi?.email && <span className="ml-1.5 text-[12px] font-normal text-texte-3">(vous)</span>}</p>
              <p className="truncate text-[12px] text-texte-3">{m.email} · depuis le {dateFr(m.ajoute_le)}</p>
            </div>
            {m.email !== moi?.email && (
              <Bouton petit variante="discret" icone={UserMinus} onClick={async () => { if (await confirmer(`Retirer ${m.nom} de l’équipe ?`, 'Il ne verra plus aucune donnée. Ce qu’il a enregistré reste dans la base.', 'Retirer', true)) await retirerMembre(m.email).catch((e) => afficher('erreur', e.message)) }}>Retirer</Bouton>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-2xl bg-surface-2/60 p-4">
        <p className="mb-3 text-[13px] font-semibold">Ajouter un associé</p>
        <div className="grid grid-cols-2 gap-3">
          <Champ libelle="Prénom" value={nom} onChange={(e) => setNom(e.target.value)} />
          <Champ libelle="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Bouton className="mt-3" icone={UserPlus} disabled={!nom.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())} onClick={() => void ajouter()}>Ajouter à l’équipe</Bouton>
        <p className="mt-2 text-[12px] leading-relaxed text-texte-3">Il installe ensuite l’application, choisit « Créer un compte » avec cet e-mail, et voit aussitôt les mêmes annonces, motos et modèles que vous.</p>
      </div>
      <div className="mt-4 flex items-end gap-2">
        <Champ className="flex-1" libelle="Mon prénom affiché" value={monNom} onChange={(e) => setMonNom(e.target.value)} />
        <Bouton disabled={!monNom.trim() || monNom === moi?.nom} onClick={() => moi && void renommerMembre(moi.email, monNom).then(() => afficher('succes', 'Prénom enregistré'))}>Enregistrer</Bouton>
        <Bouton variante="discret" icone={LogOut} onClick={() => void sb().auth.signOut()}>Se déconnecter</Bouton>
      </div>
      <p className="mt-1 text-[12px] text-texte-3">Connecté avec {session?.user.email}.</p>
      {element}
    </Carte>
  )
}

function HypothesesCalcul() {
  const { hypotheses, setHypotheses } = useEquipe()
  const { afficher } = useToast()
  const [h, setH] = useState<Hypotheses>(hypotheses)
  useEffect(() => setH(hypotheses), [hypotheses])
  const maj = (p: Partial<Hypotheses>) => setH((x) => ({ ...x, ...p }))
  const change = JSON.stringify(h) !== JSON.stringify(hypotheses)
  return (
    <Carte titre="Hypothèses de calcul" icone={Calculator} action={<Bouton petit variante="principal" disabled={!change} onClick={() => void (async () => {
      let n = h
      if (h.depart_ville.trim() !== hypotheses.depart_ville.trim()) {
        const p = await geocoder(h.depart_ville)
        if (!p) throw new Error(`Ville de départ « ${h.depart_ville} » introuvable.`)
        n = { ...h, depart_lat: p.lat, depart_lon: p.lon }
      }
      await enregistrerHypotheses(n)
      setHypotheses(n)
      afficher('succes', 'Hypothèses enregistrées pour l’équipe')
    })().catch((e) => afficher('erreur', e.message))}>Enregistrer</Bouton>}>
      <div className="grid grid-cols-3 gap-3">
        <ChampNombre libelle="Marge visée par moto" unite="€" valeur={h.marge_visee} onChange={(v) => maj({ marge_visee: v ?? 0 })} />
        <ChampNombre libelle="Budget total" unite="€" valeur={h.budget} onChange={(v) => maj({ budget: v ?? 0 })} />
        <ChampNombre libelle="Achat sous la cote" unite="%" valeur={h.decote_achat} onChange={(v) => maj({ decote_achat: v ?? 0 })} />
        <ChampNombre libelle="Remise en état moyenne" unite="€" valeur={h.remise_en_etat} onChange={(v) => maj({ remise_en_etat: v ?? 0 })} />
        <ChampNombre libelle="Assurance, annonce, divers" unite="€" valeur={h.divers} onChange={(v) => maj({ divers: v ?? 0 })} />
        <ChampNombre libelle="Âge visé" unite="ans" valeur={h.age_vise} onChange={(v) => maj({ age_vise: v ?? 0 })} />
        <ChampNombre libelle="Kilométrage max" unite="km" valeur={h.km_max} onChange={(v) => maj({ km_max: v ?? 0 })} />
        <Selection libelle="Région (carte grise)" value={h.region} onChange={(e) => maj({ region: Number(e.target.value) })}>
          {REGIONS.map((r, i) => <option key={r.nom} value={i}>{r.nom}</option>)}
        </Selection>
        <Selection libelle="Statut" value={h.statut} onChange={(e) => maj({ statut: e.target.value as Hypotheses['statut'] })}>
          <option value="part">Particulier</option>
          <option value="micro">Micro-entreprise</option>
          <option value="pro">Pro avec W garage</option>
        </Selection>
        <Champ libelle="Départ des déplacements" placeholder="Avignon ou 84000" value={h.depart_ville} onChange={(e) => maj({ depart_ville: e.target.value })} />
        <ChampNombre libelle="Coût de la voiture au km" unite="€" aide="Carburant, péages, usure ; compté en aller-retour." pas={0.01} valeur={h.cout_km} onChange={(v) => maj({ cout_km: v ?? 0 })} />
      </div>
      <p className="mt-3 text-[12px] text-texte-3">Communes à l’équipe : une modification change les calculs chez votre associé aussi.</p>
    </Carte>
  )
}

function Sauvegardes() {
  const { afficher } = useToast()
  const { confirmer, element } = useConfirmation()
  const [etat, setEtat] = useState<{ dossier: string; liste: Sauvegarde[] } | null>(null)
  const [occupe, setOccupe] = useState(false)
  const charger = () => void av().sauvegardes().then(setEtat)
  useEffect(charger, [])
  useSurChangement(['sauvegardes'], charger)
  const derniere = etat?.liste[0]
  const restaurerFichier = async (chemin: string | null) => {
    const texte = await av().lireSauvegarde(chemin)
    if (!texte) return
    let f: FichierSauvegarde
    try {
      f = JSON.parse(texte)
    } catch {
      return afficher('erreur', 'Fichier illisible.')
    }
    if (!(await confirmer('Restaurer cette sauvegarde ?', `Sauvegarde du ${dateFr(f.date)}. Les éléments qu’elle contient seront remis dans la base commune (ils remplacent leur version actuelle) ; ce qui a été créé depuis est conservé. Une sauvegarde de l’état actuel est faite avant.`, 'Restaurer'))) return
    setOccupe(true)
    try {
      await av().ecrireSauvegarde(JSON.stringify(await exporterTout()), 'avant-restauration')
      const c = await restaurer(f)
      afficher('succes', `Restauré : ${c.annonces ?? 0} annonces, ${c.motos ?? 0} motos, ${c.modeles ?? 0} modèles.`)
      charger()
    } catch (e) {
      afficher('erreur', (e as Error).message)
    } finally {
      setOccupe(false)
    }
  }
  return (
    <Carte titre="Sauvegardes" icone={Save}>
      <p className="text-[13px] leading-relaxed text-texte-2">Rien à faire : tout ce que vous faites est enregistré aussitôt dans la base commune. En plus, une copie de secours complète est faite automatiquement sur cet ordinateur, à l’ouverture puis quelques minutes après chaque changement (le vôtre ou celui de votre associé). Les 30 plus récentes sont gardées, puis une par jour pendant 3 mois.</p>
      <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-texte-2"><CheckCircle2 size={14} className="text-[#34c759]" />{derniere ? <>Dernière copie {depuis(derniere.date)}</> : 'Première copie en cours…'}</p>
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-surface-2/60 px-3 py-2 text-[12px] text-texte-2">
        <FolderOpen size={14} className="shrink-0 text-texte-3" />
        <span className="min-w-0 flex-1 truncate selectionnable" title={etat?.dossier}>{etat?.dossier}</span>
        <button className="text-accent" onClick={() => void av().ouvrirDossierSauvegardes()}>Ouvrir</button>
        <button className="text-accent" onClick={() => void av().choisirDossierSauvegardes().then((d) => d && charger())}>Changer</button>
      </div>
      <ul className="mt-3 max-h-[220px] divide-y divide-ligne overflow-y-auto">
        {(etat?.liste ?? []).slice(0, 12).map((s) => (
          <li key={s.chemin} className="flex items-center gap-3 py-2 text-[12.5px]">
            <History size={14} className="text-texte-3" />
            <span className="flex-1">{new Date(s.date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })} <span className="text-texte-3">· {depuis(s.date)} · {Math.round(s.taille / 1024)} Ko{/-auto\.json$/.test(s.fichier) ? ' · auto' : ''}</span></span>
            <button className="text-accent" disabled={occupe} onClick={() => void restaurerFichier(s.chemin)}>Restaurer</button>
          </li>
        ))}
        {etat && etat.liste.length === 0 && <li className="py-2 text-[12.5px] text-texte-3">Aucune sauvegarde pour l’instant.</li>}
      </ul>
      <Bouton className="mt-3" petit icone={RotateCcw} disabled={occupe} onClick={() => void restaurerFichier(null)}>Restaurer depuis un fichier…</Bouton>
      {element}
    </Carte>
  )
}

function RepriseV1() {
  const { modeles, rechargerModeles } = useEquipe()
  const { afficher } = useToast()
  const [texte, setTexte] = useState<string | null>(null)
  useEffect(() => void av().donneesV1().then(setTexte), [])
  if (!texte) return null
  return (
    <Carte titre="Reprise de la version 1" icone={Database}>
      <p className="text-[13px] leading-relaxed text-texte-2">Les données de l’ancienne version (motos suivies, modèles ajoutés, cotes relevées, hypothèses) sont encore sur cet ordinateur. Versez-les dans la base commune pour que votre associé les voie.</p>
      <Bouton
        className="mt-3"
        variante="principal"
        onClick={async () => {
          try {
            const r = await importerV1(texte, new Set(modeles.map((m) => m.id)))
            await av().archiverDonneesV1()
            await rechargerModeles()
            setTexte(null)
            afficher('succes', `Repris : ${r.motos} motos, ${r.modeles} modèles, ${r.cotes} cotes.`)
          } catch (e) {
            afficher('erreur', (e as Error).message)
          }
        }}
      >
        Reprendre mes données
      </Bouton>
    </Carte>
  )
}

function Connexion() {
  const { config, configurer } = useEquipe()
  const [ouvert, setOuvert] = useState(false)
  const [url, setUrl] = useState(config?.supabaseUrl ?? '')
  const [cle, setCle] = useState(config?.supabaseCle ?? '')
  return (
    <Carte titre="Base de l’équipe" icone={Database} action={!ouvert && <Bouton petit variante="discret" onClick={() => setOuvert(true)}>Modifier</Bouton>}>
      <p className="truncate text-[12.5px] text-texte-2 selectionnable">{config?.supabaseUrl}</p>
      {ouvert && (
        <div className="mt-3 space-y-3">
          <Champ libelle="Adresse du projet" value={url} onChange={(e) => setUrl(e.target.value)} />
          <Champ libelle="Clé publique (anon / publishable)" value={cle} onChange={(e) => setCle(e.target.value)} />
          <div className="flex gap-2"><Bouton onClick={() => setOuvert(false)}>Annuler</Bouton><Bouton variante="principal" onClick={() => void configurer(url, cle)}>Enregistrer et redémarrer</Bouton></div>
        </div>
      )}
    </Carte>
  )
}
