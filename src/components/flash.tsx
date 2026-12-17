"use client";

import { useEffect, useState } from "react";
import { errorText, okText } from "@/lib/format";

export function Notice({ code, ok }: { code?: string; ok?: string }) {
  const error = errorText(code);
  const success = error ? "" : okText(ok);
  const [showError, setShowError] = useState(Boolean(error));
  const [showOk, setShowOk] = useState(Boolean(success));

  useEffect(() => {
    setShowError(Boolean(error));
    setShowOk(Boolean(success));
    if (!success) return;
    const timer = window.setTimeout(() => setShowOk(false), 8000);
    return () => window.clearTimeout(timer);
  }, [error, success]);

  if (!showError && !showOk) return null;
  return (
    <div className="flash-stack">
      {showError ? (
        <p className="notice" role="alert">
          <span>{error}</span>
          <button type="button" className="flash-x" onClick={() => setShowError(false)} aria-label="Fermer l'alerte">
            ×
          </button>
        </p>
      ) : null}
      {showOk ? (
        <p className="notice ok" role="status">
          <span>{success}</span>
          <button type="button" className="flash-x" onClick={() => setShowOk(false)} aria-label="Fermer la confirmation">
            ×
          </button>
        </p>
      ) : null}
    </div>
  );
}

export function HashScroll() {
  useEffect(() => {
    const go = () => {
      const id = window.location.hash.replace(/^#/, "");
      if (!id) return;
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  return null;
}

export function SubmitPulse() {
  useEffect(() => {
    function onSubmit(event: Event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || event.defaultPrevented) return;
      const submitter = "submitter" in event ? event.submitter : null;
      const button =
        submitter instanceof HTMLButtonElement
          ? submitter
          : form.querySelector<HTMLButtonElement>("button[type='submit'], button:not([type])");
      if (!button || button.dataset.busy === "1") {
        if (button?.dataset.busy === "1") event.preventDefault();
        return;
      }
      button.dataset.busy = "1";
      button.setAttribute("aria-busy", "true");
      button.textContent = form.method.toLowerCase() === "get" ? "Recherche…" : "Envoi…";
    }
    document.addEventListener("submit", onSubmit);
    return () => document.removeEventListener("submit", onSubmit);
  }, []);
  return null;
}
