export const euros = (n: number | null | undefined, decimales = 0) =>
  n === null || n === undefined || !Number.isFinite(n) ? '–' : `${n.toLocaleString('fr-FR', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })} €`
export const nombre = (n: number | null | undefined) => (n === null || n === undefined || !Number.isFinite(n) ? '–' : Math.round(n).toLocaleString('fr-FR'))
export const km = (n: number | null | undefined) => (n === null || n === undefined ? '–' : `${nombre(n)} km`)
export function aujourdhui(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const dateFr = (iso: string | null | undefined) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '–')
export function depuis(iso: string, maintenant = Date.now()) {
  const s = Math.max(0, (maintenant - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'à l’instant'
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`
  if (s < 86400 * 7) return `il y a ${Math.floor(s / 86400)} j`
  return dateFr(iso)
}
export const prenom = (nom: string | null | undefined) => (nom ? nom.split(/[\s@.]/)[0].replace(/^./, (c) => c.toUpperCase()) : 'Quelqu’un')
