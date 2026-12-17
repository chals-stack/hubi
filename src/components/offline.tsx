"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

type OutboxItem = { id: string; op: string; payload: Record<string, string>; createdAt: number };

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("hubi", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("snapshot")) db.createObjectStore("snapshot");
      if (!db.objectStoreNames.contains("outbox")) db.createObjectStore("outbox", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function ChatThread({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [children]);
  return (
    <div className="chat" ref={ref} aria-live="polite">
      {children}
    </div>
  );
}

export function SnapshotCache({ storeKey, data }: { storeKey: "agenda" | "communautes"; data: unknown }) {
  useEffect(() => {
    openDb()
      .then((db) => {
        const tx = db.transaction("snapshot", "readwrite");
        tx.objectStore("snapshot").put({ savedAt: new Date().toISOString(), data }, storeKey);
      })
      .catch(() => undefined);
  }, [storeKey, data]);
  return null;
}

type CachedEvent = { id: string; title: string; startsAt: string; location: string; community: string; status: string };
type CachedCommunity = { id: string; name: string; summary: string; neighborhood: string; status: string; domains: string[] };

export function OfflineLibrary() {
  const [events, setEvents] = useState<CachedEvent[] | null>(null);
  const [communities, setCommunities] = useState<CachedCommunity[] | null>(null);
  useEffect(() => {
    openDb()
      .then(
        (db) =>
          new Promise<void>((resolve) => {
            const tx = db.transaction("snapshot", "readonly");
            const store = tx.objectStore("snapshot");
            const agenda = store.get("agenda");
            const directory = store.get("communautes");
            agenda.onsuccess = () => {
              const value = agenda.result as { data?: { events?: CachedEvent[] } } | undefined;
              setEvents(value?.data?.events ?? []);
            };
            directory.onsuccess = () => {
              const value = directory.result as { data?: CachedCommunity[] } | undefined;
              setCommunities(value?.data ?? []);
            };
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          }),
      )
      .catch(() => {
        setEvents([]);
        setCommunities([]);
      });
  }, []);
  const upcoming = (events ?? []).filter((event) => event.status === "planned");
  return (
    <div className="stack">
      <section className="stack">
        <h2>Agenda gardé sur cet appareil</h2>
        {events === null ? <p>Lecture de la copie locale.</p> : null}
        {events && upcoming.length === 0 ? <p>Ouvrez l'agenda une fois en ligne pour en garder une copie.</p> : null}
        {upcoming.map((event) => (
          <article className="card pad" key={event.id}>
            <h3>{event.title}</h3>
            <p>
              {new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Lome" }).format(new Date(event.startsAt))}
              {" · "}
              {event.location}
            </p>
            <p className="muted">{event.community}</p>
          </article>
        ))}
      </section>
      <section className="stack">
        <h2>Communautés gardées sur cet appareil</h2>
        {communities && communities.length === 0 ? <p>Ouvrez l'annuaire une fois en ligne pour en garder une copie.</p> : null}
        {communities?.map((community) => (
          <article className="card pad" key={community.id}>
            <h3>{community.name}</h3>
            <p>{community.summary}</p>
            <p className="muted">{community.neighborhood}</p>
          </article>
        ))}
      </section>
    </div>
  );
}

export function OfflineBridge() {
  const [offline, setOffline] = useState(false);
  const [pending, setPending] = useState(0);
  const [note, setNote] = useState("");

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    let cancelled = false;
    const readPending = async () => {
      try {
        const db = await openDb();
        const count = await new Promise<number>((resolve) => {
          const tx = db.transaction("outbox", "readonly");
          const request = tx.objectStore("outbox").count();
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => resolve(0);
        });
        if (!cancelled) setPending(count);
      } catch {
        if (!cancelled) setPending(0);
      }
    };
    const refresh = () => setOffline(!navigator.onLine);
    refresh();
    const flush = async () => {
      await readPending();
      if (!navigator.onLine) return;
      try {
        const db = await openDb();
        const items = await new Promise<OutboxItem[]>((resolve) => {
          const tx = db.transaction("outbox", "readonly");
          const request = tx.objectStore("outbox").getAll();
          request.onsuccess = () => resolve(request.result as OutboxItem[]);
          request.onerror = () => resolve([]);
        });
        if (!items.length) {
          setNote("");
          setPending(0);
          return;
        }
        const response = await fetch("/api/sync", {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({ items }),
        });
        if (!response.ok) {
          setNote(`${items.length} élément${items.length > 1 ? "s" : ""} en attente. L'envoi a échoué, un nouvel essai se fera tout seul.`);
          return;
        }
        const writer = db.transaction("outbox", "readwrite");
        for (const item of items) writer.objectStore("outbox").delete(item.id);
        await new Promise<void>((resolve) => {
          writer.oncomplete = () => resolve();
          writer.onerror = () => resolve();
        });
        setPending(0);
        setNote("Les éléments préparés hors ligne sont synchronisés.");
      } catch {
        setNote("");
      }
    };
    const onOutbox = () => {
      readPending().catch(() => undefined);
    };
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    window.addEventListener("online", flush);
    window.addEventListener("hubi-outbox", onOutbox);
    flush().catch(() => undefined);
    return () => {
      cancelled = true;
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
      window.removeEventListener("online", flush);
      window.removeEventListener("hubi-outbox", onOutbox);
    };
  }, []);

  if (!offline && !note) return null;
  const waiting = pending > 0 ? ` ${pending} action${pending > 1 ? "s" : ""} en attente d'envoi.` : "";
  return (
    <p className="offline-flag" role="status">
      {offline ? (
        <>
          Hors ligne. L'agenda et l'annuaire déjà ouverts restent sur cet appareil.{waiting}{" "}
          <a href="/hors-ligne">Voir la copie locale</a>
        </>
      ) : (
        note
      )}
    </p>
  );
}

export function OfflineEventForm({ children }: { children: ReactNode }) {
  const [queued, setQueued] = useState(false);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (navigator.onLine) return;
    event.preventDefault();
    const entries = new FormData(event.currentTarget);
    const payload: Record<string, string> = {};
    for (const [key, value] of entries.entries()) {
      if (typeof value === "string") payload[key] = value;
    }
    const db = await openDb();
    db.transaction("outbox", "readwrite").objectStore("outbox").add({
      id: crypto.randomUUID(),
      op: "create_event",
      payload,
      createdAt: Date.now(),
    } satisfies OutboxItem);
    setQueued(true);
    window.dispatchEvent(new Event("hubi-outbox"));
  }
  return (
    <form className="stack" method="post" action="/api/evenements" onSubmit={onSubmit}>
      {children}
      {queued ? <p className="notice ok" role="status">Brouillon gardé sur cet appareil. Il partira au retour de la connexion.</p> : null}
      <button className="primary" type="submit">
        Enregistrer l'événement
      </button>
    </form>
  );
}
