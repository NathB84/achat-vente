import { contextBridge, ipcRenderer } from 'electron'

const ecouter = (canal: string) => (rappel: (...a: never[]) => void) => {
  const f = (_: unknown, ...a: unknown[]) => (rappel as (...a: unknown[]) => void)(...a)
  ipcRenderer.on(canal, f)
  return () => void ipcRenderer.removeListener(canal, f)
}

// Pont minimal entre l'interface et le processus principal.
contextBridge.exposeInMainWorld('av', {
  config: () => ipcRenderer.invoke('av:config'),
  ecrireConfig: (maj: unknown) => ipcRenderer.invoke('av:config-ecrire', maj),
  version: () => ipcRenderer.invoke('av:version'),
  plateforme: () => ipcRenderer.invoke('av:plateforme'),
  lien: (url: string) => ipcRenderer.invoke('av:lien', url),
  marche: (o: unknown) => ipcRenderer.invoke('av:marche', o),
  marcheStatut: (id: number, texte: string, ok: boolean) => ipcRenderer.invoke('av:marche-statut', id, texte, ok),
  sauvegardes: () => ipcRenderer.invoke('av:sauvegardes'),
  ecrireSauvegarde: (contenu: string, raison: string) => ipcRenderer.invoke('av:sauvegarde-ecrire', contenu, raison),
  lireSauvegarde: (chemin: string | null) => ipcRenderer.invoke('av:sauvegarde-lire', chemin),
  choisirDossierSauvegardes: () => ipcRenderer.invoke('av:sauvegarde-dossier'),
  ouvrirDossierSauvegardes: () => ipcRenderer.invoke('av:sauvegarde-ouvrir'),
  donneesV1: () => ipcRenderer.invoke('av:donnees-v1'),
  archiverDonneesV1: () => ipcRenderer.invoke('av:donnees-v1-archiver'),
  installerMiseAJour: () => ipcRenderer.invoke('av:installer-mise-a-jour'),
  pastille: (n: number) => ipcRenderer.invoke('av:pastille', n),
  premierPlan: () => ipcRenderer.invoke('av:premier-plan'),
  surNavigation: ecouter('av:naviguer'),
  surAnnonceLue: ecouter('av:annonce-lue'),
  surMiseAJour: ecouter('av:mise-a-jour')
})
