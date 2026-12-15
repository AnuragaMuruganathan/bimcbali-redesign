"use client";
import { useState } from "react";
import { Swap } from "@/components/Swap";
import { Slab } from "@/components/ui";
import { KUTA, ROOMS, wa } from "@/lib/site";

/** One screen, three rooms. The next room slides in over the last one, slice by slice. */
export function Rooms() {
  const [now, go] = useState(0);
  const r = ROOMS[now];
  return (
    <section id="rooms" className="screen rest on-dark relative overflow-clip bg-navy text-white" aria-labelledby="rooms-h">
      <h2 id="rooms-h" className="sr-only">Rooms</h2>
      <Swap name={r.photo} alt={r.alt} sizes="max(100vw, 140vh)" />
      <div className="rooms__bar">
        <ul className="grid gap-(--seam)">
          {ROOMS.map((x, i) => (
            <li key={x.name}><button type="button" aria-pressed={i === now} onClick={() => go(i)} onMouseEnter={() => go(i)} className={`room ${i === now ? "room--on" : ""}`}>{x.short}</button></li>
          ))}
        </ul>
        <div className="grid justify-items-start gap-(--seam)">
          <p className="bg-white px-5 py-3 text-[clamp(1.05rem,1.35vw,1.3rem)] font-semibold leading-snug text-ink" aria-live="polite">{r.beds}, {r.ratio}<br />{r.has}</p>
          <Slab href={wa(KUTA.whatsapp, `Hello BIMC Kuta, what is the rate for a ${r.name.toLowerCase()}?`)} icon="chat">Ask the rate</Slab>
        </div>
      </div>
    </section>
  );
}
