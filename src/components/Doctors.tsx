"use client";
/* eslint-disable @next/next/no-img-element -- portraits are pre-sized by scripts/images.mjs */
import { useEffect, useState } from "react";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import type { Doctor } from "@/lib/data";
import { KUTA, wa } from "@/lib/site";

/** Columns for a team, so that the doctors and the last "ask us" tile always fill the rows. */
const columns = (n: number) => (n <= 3 ? 2 : n <= 5 ? 3 : 4);

/** Choose the need on the left, meet the team on the right. A tap on a doctor opens WhatsApp. */
export function Doctors({ doctors, groups }: { doctors: Doctor[]; groups: string[] }) {
  const [group, setGroup] = useState(groups[0]);
  useEffect(() => {
    const show = (e: Event) => setGroup((e as CustomEvent<string>).detail);
    window.addEventListener("show-doctors", show);
    return () => window.removeEventListener("show-doctors", show);
  }, []);

  return (
    <section id="doctors" className="screen rest doctors bg-white" aria-labelledby="doc-h">
      <div className="flex min-w-0 flex-col gap-(--pad) pt-(--pad) lg:min-h-0">
        <div className="px-(--pad)">
          <h2 id="doc-h" className="wall-h">{doctors.length} doctors</h2>
          <p className="mt-1 text-[clamp(1.05rem,1.4vw,1.35rem)] font-medium leading-snug">Tap one to book on WhatsApp.</p>
        </div>
        <div role="group" aria-label="What do you need help with?" className="needs no-bar">
          {groups.map((g) => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)} className="need">{g}</button>)}
        </div>
      </div>
      {groups.map((g) => {
        const team = doctors.filter((d) => d.group === g), c = columns(team.length);
        return (
          <ul key={g} hidden={g !== group} aria-label={g} className={`team ${team.length > 8 ? "team--three" : ""}`} style={{ "--c": c, "--ln": c === 2 ? 1 : 2 } as React.CSSProperties}>
            {team.map((d, i) => (
              <li key={d.slug}>
                <a href={wa(KUTA.whatsapp, `Hello BIMC Kuta, I would like an appointment with ${d.name}.`)} target="_blank" rel="noopener noreferrer" className="doc" style={{ "--i": i } as React.CSSProperties}>
                  <span className="doc__pic"><img src={`/img/doctors/${d.slug}.webp`} alt="" width={480} height={585} loading="lazy" decoding="async" /></span>
                  <span className="doc__name"><b>{d.name}</b><span title={d.role}>{d.role}</span></span>
                  <WhatsappLogo size={26} weight="fill" aria-hidden className="doc__icon" />
                </a>
              </li>
            ))}
            <li className={`team__ask ${c - (team.length % c) > 1 ? "team__ask--wide" : ""}`} style={{ "--span": c - (team.length % c) } as React.CSSProperties}>
              <a href={wa(KUTA.whatsapp, "Hello BIMC Kuta, which doctor do I need?")} target="_blank" rel="noopener noreferrer" className="on-dark"><span>Not sure?<br />Ask us</span><WhatsappLogo size={34} weight="fill" aria-hidden /></a>
            </li>
          </ul>
        );
      })}
    </section>
  );
}
