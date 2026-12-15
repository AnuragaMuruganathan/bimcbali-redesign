import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Slab } from "@/components/ui";
import { KUTA, tel } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="screen screen--last rest grid gap-(--seam) lg:grid-cols-[1fr_1.4fr]">
      <div className="on-dark p-(--pad) flex flex-col justify-center gap-(--seam) bg-blue text-white">
        <h1 className="!text-[clamp(2.4rem,4.6vw,4.4rem)]">This page is not here</h1>
        <div className="grid justify-items-start gap-(--seam)"><Slab href="/" tone="white">Go to the hospital page</Slab><Slab href={tel(KUTA.emergency)} icon="call" tone="red">Emergency {KUTA.emergency}</Slab></div>
      </div>
      <div className="cell aspect-[4/3] lg:aspect-auto"><Photo name="bimc-kuta-location" alt="BIMC Hospital Kuta and its sign on the bypass road" pos="60% 60%" /></div>
    </section>
  );
}
