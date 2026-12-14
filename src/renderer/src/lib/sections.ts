// Rubriques à plusieurs onglets (affichés sous le titre de la page). Aucune pour l'instant.
export interface Section { vers: string; libelle: string; onglets: { vers: string; libelle: string }[] }
const SECTIONS: Section[] = []
export function sectionDe(chemin: string): Section | undefined {
  return SECTIONS.find((s) => s.onglets.some((o) => chemin === o.vers))
}
