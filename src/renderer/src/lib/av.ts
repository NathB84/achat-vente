import type { AnnonceLue, Sauvegarde } from '@shared/types'

export interface ConfigAv { supabaseUrl: string; supabaseCle: string; dossierSauvegardes: string | null }

declare global {
  interface Window {
    av: {
      config: () => Promise<ConfigAv>
      ecrireConfig: (maj: Partial<ConfigAv>) => Promise<ConfigAv>
      version: () => Promise<string>
      plateforme: () => Promise<string>
      lien: (url: string) => Promise<void>
      marche: (o: { titre: string; url: string }) => Promise<void>
      marcheStatut: (id: number, texte: string, ok: boolean) => Promise<void>
      sauvegardes: () => Promise<{ dossier: string; liste: Sauvegarde[] }>
      ecrireSauvegarde: (contenu: string, raison: string) => Promise<Sauvegarde>
      lireSauvegarde: (chemin: string | null) => Promise<string | null>
      choisirDossierSauvegardes: () => Promise<string | null>
      ouvrirDossierSauvegardes: () => Promise<void>
      donneesV1: () => Promise<string | null>
      archiverDonneesV1: () => Promise<void>
      installerMiseAJour: () => Promise<void>
      /** Nombre d'alertes non vues sur l'icône du Dock (Mac) ; 0 l'efface. */
      pastille: (n: number) => Promise<void>
      premierPlan: () => Promise<void>
      surNavigation: (rappel: (route: string) => void) => () => void
      surAnnonceLue: (rappel: (fenetreId: number, a: AnnonceLue) => void) => () => void
      surMiseAJour: (rappel: (version: string) => void) => () => void
    }
  }
}

export const av = () => window.av
