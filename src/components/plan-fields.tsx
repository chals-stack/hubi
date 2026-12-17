"use client";

import { useMemo, useState } from "react";
import { IFT_SPACES, hoursLabel, spaceById, suggestedSlots, weekdayOfKey, type SpaceId } from "@/lib/hours";

export function PlanFields({ day }: { day: string }) {
  const [spaceId, setSpaceId] = useState<SpaceId>("mediatheque");
  const [date, setDate] = useState(day);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [location, setLocation] = useState(IFT_SPACES[1]?.location ?? "Institut français du Togo");
  const space = spaceById(spaceId) ?? IFT_SPACES[1];
  const weekday = weekdayOfKey(date);
  const slots = useMemo(() => suggestedSlots(spaceId, date), [spaceId, date]);
  const closed = weekday === 0 || weekday === 1;

  function chooseSpace(next: SpaceId) {
    const found = spaceById(next);
    setSpaceId(next);
    if (found) setLocation(found.location);
    setStart("");
    setEnd("");
  }

  return (
    <>
      <label>
        Espace de l'IFT
        <select name="space" value={spaceId} onChange={(event) => chooseSpace(event.target.value as SpaceId)}>
          {IFT_SPACES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <p className="muted">{space?.detail}</p>
      <label>
        Jour
        <input
          type="date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            setStart("");
            setEnd("");
          }}
        />
      </label>
      {closed ? <p className="notice">Ce jour est fermé dans les programmes 2026. Choisissez un jour du mardi au samedi.</p> : null}
      {weekday !== null && !closed ? <p className="muted">Créneaux publiés ou proposés : {hoursLabel(spaceId, weekday)}.</p> : null}
      {slots.length ? (
        <div className="chips">
          {slots.map((slot) => (
            <button
              key={slot.label}
              type="button"
              className={start === slot.start ? "chip is-on" : "chip"}
              onClick={() => {
                setStart(slot.start);
                setEnd(slot.end);
              }}
            >
              {slot.label}
            </button>
          ))}
        </div>
      ) : null}
      <label>
        Début
        <input name="startsAt" type="datetime-local" required value={start} onChange={(event) => setStart(event.target.value)} />
      </label>
      <label>
        Fin
        <input name="endsAt" type="datetime-local" required value={end} onChange={(event) => setEnd(event.target.value)} />
      </label>
      <label>
        Lieu
        <input name="location" required maxLength={160} value={location} onChange={(event) => setLocation(event.target.value)} />
      </label>
    </>
  );
}
