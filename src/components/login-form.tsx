"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type Account = { email: string; password: string; roleLabel: string; personName: string };

export function LoginForm({ accounts, next }: { accounts: Account[]; next: string }) {
  const [email, setEmail] = useState(accounts[0]?.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const result = await authClient.signIn.email({ email, password });
    if (result.error) {
      setError("Adresse ou mot de passe incorrect.");
      setPending(false);
      return;
    }
    window.location.assign(next.startsWith("/") && !next.startsWith("//") ? next : "/accueil");
  }

  return (
    <div className="stack">
      <div className="stack">
        {accounts.map((account) => (
          <button
            key={account.email}
            type="button"
            className={email === account.email ? "account is-on" : "account"}
            aria-pressed={email === account.email}
            onClick={() => {
              setEmail(account.email);
              setPassword(account.password);
              setError("");
            }}
          >
            <strong>{account.personName}</strong>
            <span>{account.roleLabel}</span>
            <span className="muted">{account.email}</span>
            <span>Mot de passe : {account.password}</span>
          </button>
        ))}
      </div>
      <form className="stack" onSubmit={onSubmit}>
        <label>
          Adresse
          <input name="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Mot de passe
          <input name="password" type="text" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {error ? (
          <p className="notice" role="alert">
            {error}
          </p>
        ) : null}
        <button className="primary" type="submit" disabled={pending}>
          {pending ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </div>
  );
}

export function LogoutButton() {
  return (
    <button
      className="primary"
      type="button"
      onClick={() => {
        authClient.signOut().finally(() => window.location.assign("/connexion"));
      }}
    >
      Se déconnecter
    </button>
  );
}
