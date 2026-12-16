"use client";

import { useState } from "react";
import { HubiMascot } from "./mascot";

const COPY = {
  fr: {
    skip: "Passer",
    next: "Suivant",
    start: "Commencer",
    steps: [
      {
        kicker: "01",
        title: "Toutes vos communautés, au même endroit",
        text: "Le registre partagé de l'Institut français du Togo : fiches, référents et domaines.",
      },
      {
        kicker: "02",
        title: "Planifié ici, suivi sur WhatsApp",
        text: "L'agenda et les inscriptions restent lisibles, même quand la connexion manque.",
      },
      {
        kicker: "03",
        title: "Un bilan clair, en un geste",
        text: "Chiffres, comptes rendus et conventions, prêts pour le rapport d'activité.",
      },
    ],
  },
  en: {
    skip: "Skip",
    next: "Next",
    start: "Start",
    steps: [
      {
        kicker: "01",
        title: "Every community, in one place",
        text: "The shared registry of the Institut français du Togo.",
      },
      {
        kicker: "02",
        title: "Planned here, followed on WhatsApp",
        text: "The agenda stays readable, even offline.",
      },
      {
        kicker: "03",
        title: "A clear report, in one gesture",
        text: "Figures, write-ups and agreements, ready when you need them. The portal itself is in French.",
      },
    ],
  },
} as const;

export function Onboarding() {
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [step, setStep] = useState(0);
  const copy = COPY[lang];
  const current = copy.steps[step];

  function finish() {
    window.localStorage.setItem("hubi-onboarding", "1");
    window.location.assign("/accueil");
  }

  return (
    <div className="onboard">
      <div className="splash" aria-hidden="true">
        <div className="splash-inner">
          <HubiMascot size={168} />
          <p>Hubi</p>
        </div>
      </div>
      <main className="onboard-screen" id="contenu">
        <div className="lang">
          <button type="button" className="primary" aria-pressed={lang === "fr"} onClick={() => setLang("fr")}>
            FR
          </button>
          <button type="button" className="ghost" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
            EN
          </button>
        </div>
        <div className="scene card" aria-hidden="true">
          {step === 0 ? <HubiMascot size={210} /> : null}
          {step === 1 ? <AgendaScene /> : null}
          {step === 2 ? <ImpactScene /> : null}
        </div>
        <div className="step-copy">
          <p className="kicker">{current.kicker}</p>
          <h1>{current.title}</h1>
          <p className="lead" style={{ marginInline: "auto" }}>
            {current.text}
          </p>
        </div>
        <div className="actions">
          <button type="button" className="ghost" onClick={finish}>
            {copy.skip}
          </button>
          {step < 2 ? (
            <button type="button" className="primary" onClick={() => setStep((value) => value + 1)}>
              {copy.next}
            </button>
          ) : (
            <button type="button" className="primary" onClick={finish}>
              {copy.start}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

function AgendaScene() {
  return (
    <svg viewBox="0 0 280 220" width="260" height="200" aria-hidden="true">
      <rect x="28" y="24" width="120" height="176" rx="18" fill="#fff" stroke="#1c1917" strokeWidth="3" />
      <rect x="40" y="40" width="96" height="140" rx="8" fill="#f4f1ea" />
      <path d="M88 48 C70 90 100 110 88 168" fill="none" stroke="#0f6dbf" strokeWidth="4" strokeLinecap="round" />
      <circle cx="88" cy="168" r="6" fill="#0f6dbf" />
      <rect x="156" y="36" width="96" height="78" rx="16" fill="#e7f5fc" stroke="#e6e6e6" />
      <text x="170" y="70" fontSize="14" fontWeight="700" fill="#1c1917">18 déc.</text>
      <text x="170" y="92" fontSize="12" fill="#44403c">React</text>
      <rect x="156" y="126" width="96" height="64" rx="16" fill="#f6c445" />
    </svg>
  );
}

function ImpactScene() {
  return (
    <svg viewBox="0 0 280 180" width="260" height="170" aria-hidden="true">
      <rect x="36" y="110" width="36" height="40" rx="8" fill="#8ed1fc" />
      <rect x="86" y="78" width="36" height="72" rx="8" fill="#0093d0" />
      <rect x="136" y="46" width="36" height="104" rx="8" fill="#0f6dbf" />
      <rect x="186" y="68" width="36" height="82" rx="8" fill="#0b4f93" />
    </svg>
  );
}
