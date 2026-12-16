import { HubiMascot } from "@/components/mascot";
import { LoginForm } from "@/components/login-form";
import { safeNext } from "@/lib/format";
import { listDemoLogins } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ suivant?: string }> }) {
  const query = await searchParams;
  const { db } = await ensureReady();
  const accounts = await listDemoLogins(db);
  return (
    <main id="contenu" className="content narrow">
      <a className="brand" href="/">
        <HubiMascot size={56} label="Mascotte Hubi" />
        <span>Hubi</span>
      </a>
      <h1>Connexion</h1>
      <p className="lead">Trois comptes de démonstration, un par rôle. Touchez un compte pour remplir le formulaire, puis connectez-vous.</p>
      <p className="demo-note">Personnes et numéros fictifs. Ces mots de passe ne protègent pas de vraies données.</p>
      <LoginForm accounts={accounts} next={safeNext(query.suivant)} />
      <p>
        <a href="/agenda">Continuer sans compte, en consultation</a>
      </p>
    </main>
  );
}
