"use client";
/* eslint-disable @next/next/no-img-element -- logos are pre-sized by scripts/images.mjs */
import { useDeferredValue, useMemo, useState } from "react";
import { Slab } from "@/components/ui";
import type { Insurer } from "@/lib/data";
import { KUTA, tel } from "@/lib/site";

const FIT = 8;

/** The question is the design: type the insurer, read the answer. */
export function Insurance({ insurers }: { insurers: Insurer[] }) {
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q.trim().toLowerCase());
  const hits = useMemo(() => (dq ? insurers.filter((i) => `${i.name} ${i.country}`.toLowerCase().includes(dq)) : []), [insurers, dq]);
  const rows = useMemo(() => {
    const logos = [...new Set(insurers.flatMap((i) => i.logo ?? []))];
    return [0, 1, 2].map((r) => logos.filter((_, i) => i % 3 === r));
  }, [insurers]);

  return (
    <section id="insurance" className="screen rest grid grid-rows-[auto_1fr] bg-white max-lg:!min-h-0" aria-labelledby="ins-h">
      <div className="on-dark bg-blue text-white transition-colors focus-within:bg-blue-deep">
        <h2 id="ins-h" className="sr-only">Insurance</h2>
        <label htmlFor="insurer" className="block px-(--pad) pt-(--pad) text-[clamp(1.35rem,1.9vw,1.9rem)] font-semibold leading-tight">Who is your insurer?</label>
        <input id="insurer" name="insurer" type="text" inputMode="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name" autoComplete="off" spellCheck={false} className="ask" />
      </div>
      <div className="relative min-h-[360px] overflow-clip">
        <p className="sr-only" aria-live="polite">{dq ? `${hits.length} partners match` : ""}</p>
        {!dq ? (
          <div role="img" aria-label={`Logos of some of our ${insurers.length} insurance partners`} className="strips absolute inset-0 grid grid-rows-3">
            {rows.map((logos, r) => (
              <div key={r} className={`strip min-h-0 ${r % 2 ? "strip--back" : ""}`} style={{ "--t": `${110 + r * 18}s` } as React.CSSProperties}>
                {[...logos, ...logos].map((src, i) => <span key={i} className="grid h-full w-[clamp(150px,15vw,260px)] grid-rows-[100%] place-items-center"><img src={src} alt="" width={240} height={120} loading="lazy" decoding="async" className="w-auto max-h-[min(84px,62%)] max-w-[72%] object-contain" /></span>)}
              </div>
            ))}
          </div>
        ) : (
          <div className="absolute inset-0 grid grid-rows-[auto_1fr] gap-(--seam) pt-(--seam)" data-scroll>
            <div className="flex flex-wrap items-center justify-between gap-(--seam) px-(--pad) py-2">
              <p key={hits.length ? "yes" : "no"} className="wall-h answer__in">{hits.length ? "Yes, we know them" : "Not on our list yet"}</p>
              {hits.length > 0 && <Slab href={tel(KUTA.call)} icon="call">Confirm your cover</Slab>}
            </div>
            {!hits.length && <Slab href={tel(KUTA.call)} icon="call" big className="slab--huge on-dark outline-offset-[-8px]">Call and we will check</Slab>}
            {hits.length > 0 && <ul className="no-bar grid content-start gap-(--seam) overflow-y-auto sm:grid-cols-2 lg:auto-rows-fr lg:grid-cols-4 lg:content-stretch">
              {hits.slice(0, FIT).map((i) => (
                <li key={i.name + i.country} className="flex min-h-[78px] items-center gap-3 bg-sky px-(--pad) py-3">
                  {i.logo && <img src={i.logo} alt="" className="max-h-12 w-[84px] shrink-0 object-contain mix-blend-multiply" />}
                  <span className="min-w-0 text-[clamp(1.05rem,1.3vw,1.25rem)] leading-tight"><span className="block break-words font-bold">{i.name}</span>{i === hits[FIT - 1] && hits.length > FIT ? `and ${hits.length - FIT} more` : i.country}</span>
                </li>
              ))}
            </ul>}
          </div>
        )}
      </div>
    </section>
  );
}
