"use client";

import { useEffect, useState } from "react";
import { Onboarding } from "@/components/onboarding";

export default function HomePage() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.localStorage.getItem("hubi-onboarding") === "1") {
      window.location.replace("/accueil");
      return;
    }
    setReady(true);
  }, []);
  if (!ready) {
    return (
      <main id="contenu" className="onboard-screen">
        <h1>Hubi</h1>
        <p>Ouverture du portail…</p>
      </main>
    );
  }
  return <Onboarding />;
}
