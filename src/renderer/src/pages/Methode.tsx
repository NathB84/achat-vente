import { CalendarRange, FileCheck2, Landmark, ShieldAlert, TrendingUp, Zap } from 'lucide-react'
import { Carte, EnTetePage } from '../components/ui'
import { Liste } from '../components/communs'

export function PageMethode() {
  return (
    <>
      <EnTetePage titre="Méthode" sousTitre="Ce qui fait gagner de l’argent, et ce qui en fait perdre." />
      <div className="grid grid-cols-1 gap-5 p-8 xl:grid-cols-2">
        <Carte titre="Être le premier" icone={Zap}>
          <ol className="list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-texte-2">
            <li>Pour chaque modèle visé, ouvrez Leboncoin depuis sa fiche, puis « Sauvegarder la recherche » avec les notifications activées dans l’appli mobile.</li>
            <li>À la notification, ouvrez la fiche du modèle et entrez prix, année et km de l’annonce : le verdict est immédiat.</li>
            <li>Si c’est vert, appelez plutôt qu’écrire. Les bonnes affaires partent en quelques heures.</li>
            <li>Enregistrez l’annonce dans la base, même si vous ne l’achetez pas : elle nourrit les prix du marché.</li>
            <li>Venez avec la liste de contrôle du modèle et le paiement prêt.</li>
          </ol>
          <p className="mt-3 text-[12px] text-texte-3">Pas de robot de collecte : Leboncoin l’interdit et bloque les robots. Les alertes natives sont aussi rapides, et sans risque pour votre compte.</p>
        </Carte>
        <Carte titre="Le bon calendrier" icone={CalendarRange}>
          <p className="text-[13px] leading-relaxed text-texte-2">Achetez de novembre à février, quand la demande est faible et que les vendeurs veulent se débarrasser de la moto avant l’hiver. Revendez de mars à juin, quand les prix remontent, souvent d’environ 10 %.</p>
        </Carte>
        <Carte titre="Les papiers" icone={FileCheck2}>
          <Liste points={['Carte grise barrée, datée, signée avec l’heure de la vente', 'Certificat de cession (cerfa 15776) en 2 exemplaires', 'Certificat de non-gage de moins de 15 jours', 'Rapport HistoVec demandé au vendeur', 'Contrôle technique de moins de 6 mois pour une moto qui y est soumise', 'Numéro de cadre identique à la carte grise (case E), sans trace de meulage', 'Factures d’entretien : gardez-les, elles se revendent']} />
        </Carte>
        <Carte titre="Le statut, avant la troisième moto" icone={Landmark}>
          <p className="mb-2 text-[13px] leading-relaxed text-texte-2">Acheter pour revendre régulièrement est une activité commerciale, même entre particuliers, et peut être requalifié avec redressement.</p>
          <Liste points={['Micro-entreprise : cotisations d’environ 12,3 % du prix de vente, pas de la marge. L’application les calcule selon le statut choisi.', 'Registre de police et déclaration en préfecture pour la revente d’occasion', 'En pro, la déclaration d’achat et le certificat W garage évitent de refaire la carte grise']} />
          <p className="mt-2 text-[12px] text-texte-3">À valider avec un expert-comptable ou la CCI. Taux 2026 indicatifs.</p>
        </Carte>
        <Carte titre="Éviter les arnaques" icone={ShieldAlert}>
          <Liste points={['Jamais d’acompte avant d’avoir vu la moto et les papiers', 'Prix très bas, vendeur absent, livraison proposée : fuyez', 'Virement instantané sur place, ou chèque de banque vérifié auprès de l’agence', 'Moteur froid à votre arrivée : posez la main dessus', 'Vendeur différent du titulaire de la carte grise : exigez une explication écrite']} />
        </Carte>
        <Carte titre="Ce qui fait la marge" icone={TrendingUp}>
          <Liste points={['Négocier 8 à 12 % sous le prix affiché en hiver, en s’appuyant sur les défauts relevés', 'Un nettoyage soigné : 30 € de produits, souvent 200 à 300 € de plus à la revente', 'Des photos de jour et une annonce complète avec factures', 'Remettre la moto d’origine et vendre la ligne à part rapporte souvent plus', 'Les modèles A2 : la demande des jeunes permis ne faiblit pas']} />
        </Carte>
      </div>
    </>
  )
}
