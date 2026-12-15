"use client";
import { useState } from "react";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { Swap } from "@/components/Swap";
import { Cut } from "@/components/ui";
import type { Package, PackageGroup } from "@/lib/data";
import { KUTA, wa } from "@/lib/site";

const GROUPS: PackageGroup[] = ["Surgery", "Check-ups", "Dental"];
/* Where the people are in each photo, so a tall crop keeps them in view */
const POS: Record<string, string> = {
  "tkr-robotic": "12% 50%", "package-arthroscopy": "62% 50%", "visa-medical": "88% 50%", "package-mcu-comprehensive": "32% 50%",
  "package-mcu-diamond": "38% 50%", "package-mcu-ruby": "68% 50%", "package-std-screening": "92% 50%", "package-dental-whitening": "36% 50%",
};

/** The first three things a package includes, without the small print in brackets */
const included = ({ includes }: Package) => {
  const first = includes.slice(0, 3).map((t, i) => t.replace(/\s*\([^)]*\)/g, "").replace(/^[A-Z](?=[a-z])/, (c) => (i ? c.toLowerCase() : c)));
  return `${first.join(", ")}${includes.length > 3 ? ` and ${includes.length - 3} more` : ""}.`;
};

/** The photo on one side, one short price list on the other. */
export function Packages({ packages }: { packages: Package[] }) {
  const [at, setAt] = useState(packages[0].slug);
  const now = packages.find((p) => p.slug === at)!;

  return (
    <section id="packages" className="screen rest prices bg-white" aria-labelledby="pkg-h">
      <div className="prices__photo"><Swap name={now.image} alt="" pos={POS[now.image]} sizes="(min-width:1024px) max(42vw, 125vh), 100vw" /></div>
      <div className="flex min-h-0 flex-col">
        <div className="flex flex-wrap items-end justify-between gap-x-(--pad) gap-y-3 px-(--pad) py-(--pad)">
          <h2 id="pkg-h" className="wall-h"><Cut>Prices</Cut></h2>
          <div role="group" aria-label="Kind of care" className="flex gap-(--seam)">
            {GROUPS.map((g) => <button key={g} type="button" aria-pressed={g === now.group} onClick={() => setAt(packages.find((p) => p.group === g)!.slug)} className="tab">{g}</button>)}
          </div>
        </div>
        {GROUPS.map((g) => [g, packages.filter((p) => p.group === g)] as const).map(([g, list]) => (
          <ul key={g} hidden={g !== now.group} aria-label={g} className="fees" style={{ "--open": list.length > 3 ? 2.4 : 1.5 } as React.CSSProperties}>
            {list.map((p, i) => (
              <li key={p.slug} className={`fee ${p === now ? "fee--on on-dark" : ""}`} style={{ "--i": i } as React.CSSProperties}>
                <button type="button" aria-expanded={p === now} onClick={() => setAt(p.slug)}><span>{p.title}</span><span className="num whitespace-nowrap">{p.price}</span></button>
                {p === now && (
                  <div className="fee__more">
                    <p>{included(p)}</p>
                    <a href={wa(KUTA.whatsapp, `Hello BIMC Kuta, I would like to book: ${p.title} (${p.price}).`)} target="_blank" rel="noopener noreferrer">Book <WhatsappLogo size={24} weight="fill" aria-hidden /></a>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
