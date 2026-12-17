import { HubiMascot } from "@/components/mascot";

export default function PrivacyPage() {
  return (
    <main id="contenu" className="content stack">
      <a className="brand" href="/accueil">
        <HubiMascot size={48} />
        <span>Hubi</span>
      </a>
      <h1>Confidentialité</h1>
      <p className="lead">Ce texte explique, en langage clair, ce que Hubi garde et pourquoi. Il s'applique au démonstrateur préparé pour l'Institut français du Togo.</p>
      <section className="card pad stack">
        <h2>Qui est responsable</h2>
        <p>L'Institut français du Togo décide des données du registre. Hubi est l'outil qui les range. Pour une question sur ce démonstrateur, écrivez à admin@hubi.tg.</p>
        <h2>Ce qui est enregistré</h2>
        <p>Le moins possible. Une communauté : son nom, son quartier, ses domaines, un court texte. Un référent : son nom, sa fonction, et un seul moyen de contact, seulement si la case de consentement est cochée. Une inscription : un prénom, rien d'autre. Pas d'adresse, pas de date de naissance, pas de pièce d'identité.</p>
        <h2>Pourquoi</h2>
        <p>Pour savoir quelles communautés travaillent avec l'Institut, retrouver les séances, suivre les échéances des conventions, et produire un rapport chiffré. Les messages WhatsApp de démonstration servent au même suivi.</p>
        <h2>Combien de temps</h2>
        <p>Les comptes de connexion restent tant que le rôle est utile. Les événements et les comptes rendus sont gardés pour le rapport d'activité, en pratique cinq ans. Une convention est gardée pendant sa durée, puis cinq ans. Vous pouvez demander une correction ou un effacement.</p>
        <h2>Textes applicables</h2>
        <p>Le règlement général sur la protection des données, et la loi togolaise n° 2019-014 relative à la protection des données à caractère personnel. Le consentement est une case à cocher, pas une case déjà remplie.</p>
        <h2>Aide à la rédaction</h2>
        <p>
          Le bouton qui prépare un compte rendu ou le récit du bilan peut envoyer le texte des notes et les totaux déjà affichés à un service d'intelligence artificielle, via Vercel AI Gateway, uniquement quand une clé est configurée. Ce service reçoit le texte à reformuler, pas les mots de passe, pas les conventions, pas les numéros de téléphone. Sans clé, Hubi rédige sur son propre serveur et n'envoie rien à l'extérieur. Le résultat reste une proposition : les chiffres du registre ne sont pas modifiés.
        </p>
        <h2>Démonstration</h2>
        <p>Les communautés et les séances livrées avec Hubi reprennent des pages publiques de l'Institut français du Togo et des communautés. Les comptes de connexion restent fictifs. Aucun référent n'est préchargé. Les présences ne sont chiffrées que lorsqu'elles sont saisies, avec consentement.</p>
      </section>
      <p>
        <a href="/connexion">Retour à la connexion</a>
      </p>
    </main>
  );
}
