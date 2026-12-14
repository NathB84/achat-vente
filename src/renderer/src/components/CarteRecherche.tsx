import { useState } from 'react'
import { AppWindow, Globe, Search } from 'lucide-react'
import { filtresPourModele, urlAutoScout, urlLeboncoin, type FiltresRecherche } from '@shared/calculs'
import type { Modele } from '@shared/types'
import { av } from '../lib/av'
import { noterRecherche } from '../lib/base'
import { useEquipe } from '../lib/equipe'
import { Bouton, Carte, Selection } from './ui'
import { ChampNombre } from './communs'

/** Filtres de recherche et ouverture de Leboncoin / AutoScout24 (dans l'application ou le navigateur). */
export function CarteRecherche({ modele, texteLibre = '' }: { modele: Modele | null; texteLibre?: string }) {
  const { hypotheses } = useEquipe()
  const [f, setF] = useState<FiltresRecherche>(() => filtresPourModele(modele, hypotheses, texteLibre))
  const maj = (p: Partial<FiltresRecherche>) => setF((x) => ({ ...x, ...p }))
  const ouvrir = (site: 'Leboncoin' | 'AutoScout24', dansAppli: boolean) => {
    const url = site === 'Leboncoin' ? urlLeboncoin(f) : urlAutoScout(f)
    void noterRecherche({ texte: modele?.nom ?? f.texte, site, url, modele_id: modele?.id ?? null }).catch(() => {})
    if (dansAppli) void av().marche({ titre: `${site} · ${modele?.nom ?? f.texte}`, url })
    else void av().lien(url)
  }
  return (
    <Carte titre="Chercher les annonces" icone={Search}>
      <div className="grid grid-cols-3 gap-3">
        <ChampNombre libelle="Prix min" unite="€" valeur={f.prixMin} onChange={(v) => maj({ prixMin: v })} placeholder="Aucun" />
        <ChampNombre libelle="Prix max" unite="€" valeur={f.prixMax} onChange={(v) => maj({ prixMax: v })} />
        <ChampNombre libelle="Km max" unite="km" valeur={f.kmMax} onChange={(v) => maj({ kmMax: v })} />
        <ChampNombre libelle="Année min" valeur={f.anneeMin} onChange={(v) => maj({ anneeMin: v })} />
        <ChampNombre libelle="Année max" valeur={f.anneeMax} onChange={(v) => maj({ anneeMax: v })} />
        <Selection libelle="Tri" value={f.tri} onChange={(e) => maj({ tri: e.target.value as FiltresRecherche['tri'] })}>
          <option value="recent">Plus récentes</option>
          <option value="prix">Prix croissant</option>
          <option value="pertinence">Pertinence</option>
        </Selection>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Bouton variante="principal" icone={AppWindow} onClick={() => ouvrir('Leboncoin', true)}>Ouvrir Leboncoin</Bouton>
        <Bouton icone={Globe} onClick={() => ouvrir('Leboncoin', false)}>Dans mon navigateur</Bouton>
        <Bouton variante="discret" onClick={() => ouvrir('AutoScout24', true)}>AutoScout24</Bouton>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-texte-3">
        {modele ? `Prix max = achat visé, ${hypotheses.decote_achat} % sous la cote. ` : ''}Dans la fenêtre Leboncoin, ouvrez une annonce et cliquez sur « Enregistrer cette annonce » : elle rejoint la base commune. Pour être alerté, « Sauvegarder la recherche » sur Leboncoin.
      </p>
    </Carte>
  )
}
