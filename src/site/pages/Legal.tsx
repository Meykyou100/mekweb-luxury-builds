import { useRef } from "react";
import { analyticsEnabled } from "@site/lib/analytics";
import { TLink } from "@site/components/Transition";
import { PageHero } from "@site/components/Blocks";
import { business } from "@site/content/site";
import { brand } from "@site/config/brand";
import { photos } from "@site/content/photos";
import { useReveal } from "@site/lib/useReveal";
import { useSeo } from "@site/lib/seo";

const UPDATED = "25 décembre 2026";

export function Privacy() {
  useSeo({ title: "Politique de confidentialité", description: "Comment MekWeb Agency collecte, utilise et protège vos données personnelles.", path: "/confidentialite" });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero eyebrow="Légal" title="Politique de confidentialité" lead={`Dernière mise à jour : ${UPDATED}.`} />
      <section className="section">
        <div className="container prose">
          <h2>Responsable du traitement</h2>
          <p>
            {business.name}, {business.city}, {business.country}. Contact : <a href={`mailto:${business.email}`}>{business.email}</a>.
          </p>
          <h2>Données collectées</h2>
          <p>Nous collectons uniquement les données que vous nous transmettez volontairement :</p>
          <ul>
            <li>via le formulaire de demande de devis : nom, entreprise, e-mail, téléphone, ville, et les informations décrivant votre projet ;</li>
            <li>via le formulaire de contact : nom, téléphone, e-mail, jour souhaité pour l’appel et votre message ;</li>
            <li>via votre lien personnel pour donner un avis : votre note, votre texte, votre nom et votre entreprise. Ils sont publiés sur ce site après relecture, et retirés sur simple demande ;</li>
            <li>via un message vocal d’avis : votre voix, votre prénom et votre entreprise, publiés avec votre accord et retirés sur simple demande ;</li>
            <li>lorsque vous nous contactez par WhatsApp, e-mail, téléphone ou Instagram : les informations contenues dans vos messages.</li>
          </ul>
          <p>Pour limiter les envois abusifs, une empreinte chiffrée de votre adresse IP peut être enregistrée avec votre demande. L’adresse elle-même n’est pas conservée.</p>
          <p>
            Sur la page « Aperçu », le nom et la ville que vous écrivez restent dans votre navigateur et dans le lien que vous choisissez de partager. Ils ne nous sont envoyés que si vous demandez ce site par le formulaire de devis.
          </p>
          <h2>Finalités</h2>
          <ul>
            <li>répondre à votre demande et vous recontacter ;</li>
            <li>préparer et suivre un devis ;</li>
            <li>gérer la relation commerciale si vous devenez client.</li>
          </ul>
          <p>Vos données ne sont jamais vendues ni utilisées à des fins publicitaires.</p>
          <h2>Base légale</h2>
          <p>Le traitement repose sur votre demande (mesures précontractuelles) et sur votre consentement, exprimé lors de l’envoi du formulaire.</p>
          <h2>Destinataires et sous-traitants</h2>
          <p>
            Les données sont destinées uniquement à {business.name}. Elles peuvent être hébergées ou traitées par des prestataires techniques nécessaires au fonctionnement du site
            (hébergement, base de données, envoi d’e-mails), dans le cadre de leurs engagements de confidentialité.
          </p>
          <h2>Durée de conservation</h2>
          <p>Les données sont conservées le temps nécessaire au traitement de votre demande et au suivi de la relation commerciale, puis supprimées ou archivées conformément aux obligations légales.</p>
          <h2>Vos droits</h2>
          <p>
            Conformément à la loi marocaine n° 09-08 et, pour les personnes situées dans l’Union européenne, au Règlement général sur la protection des données (RGPD), vous disposez d’un droit
            d’accès, de rectification, d’opposition et de suppression de vos données. Pour l’exercer, écrivez-nous à <a href={`mailto:${business.email}`}>{business.email}</a>.
          </p>
          <p>Vous pouvez également adresser une réclamation à la CNDP (Maroc) ou à l’autorité de protection des données de votre pays.</p>
          <h2>Cookies</h2>
          <p>
            Ce site n’utilise pas de cookies publicitaires.{" "}
            {analyticsEnabled
              ? "Une mesure d’audience respectueuse de la vie privée, sans cookies et sans données personnelles, nous aide à comprendre quelles pages sont utiles (statistiques agrégées et anonymes). Si votre navigateur envoie le signal « Do Not Track » ou « Global Privacy Control », aucune mesure n’est effectuée."
              : "Aucun outil de mesure d’audience n’est utilisé."}
          </p>
          <p>
            Nous comptons seulement les clics sur nos liens de contact (WhatsApp, téléphone, e-mail, Instagram) et les formulaires d’appel commencés puis quittés : le type d’action, la page et l’heure, sans rien qui
            permette de vous reconnaître et sans ce que vous avez écrit. Ces lignes sont effacées après 90 jours. Rien n’est compté si votre navigateur envoie le signal « Do Not Track » ou « Global Privacy Control ».
          </p>
        </div>
      </section>
    </div>
  );
}

export function LegalNotice() {
  useSeo({ title: "Mentions légales", description: "Mentions légales du site MekWeb Agency.", path: "/mentions-legales" });
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  const l = business.legal;
  const rows: [string, string][] = (
    [
      ["Nom commercial", business.name],
      ["Forme juridique", l.legalForm],
      ["Responsable de la publication", business.founder],
      ["Adresse", l.registeredAddress || `${business.city}, ${business.country}`],
      ["RC", l.rc],
      ["ICE", l.ice],
      ["Identifiant fiscal", l.taxId],
      ["E-mail", business.email],
      ["Téléphone", business.phones[0].display],
      ["Hébergement", l.host],
    ] as [string, string][]
  ).filter(([, v]) => Boolean(v));
  return (
    <div ref={root}>
      <PageHero eyebrow="Légal" title="Mentions légales" lead={`Dernière mise à jour : ${UPDATED}.`} />
      <section className="section">
        <div className="container prose">
          <h2>Éditeur du site</h2>
          <dl className="facts">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h2>Propriété intellectuelle</h2>
          <p>
            L’ensemble des contenus de ce site (textes, logo, éléments graphiques et scènes 3D) est la propriété de {business.name}, sauf mention contraire (voir les crédits photos). Toute reproduction sans
            autorisation est interdite.
          </p>
          {Object.values(photos).some((p) => p.credit) && (
            <>
              <h2>Crédits photos</h2>
              <ul>
                {Object.values(photos)
                  .filter((p) => p.name && p.credit)
                  .map((p) => (
                    <li key={p.name}>{p.credit} (licence Unsplash)</li>
                  ))}
              </ul>
            </>
          )}
          <h2>Responsabilité</h2>
          <p>
            {business.name} s’efforce de fournir des informations exactes et à jour. Les tarifs indiqués sont donnés à titre indicatif ; seul le devis signé fait foi.
          </p>
          <h2>Données personnelles</h2>
          <p>
            Voir notre <TLink to="/confidentialite">politique de confidentialité</TLink>. Site : {brand.siteUrl}.
          </p>
        </div>
      </section>
    </div>
  );
}
