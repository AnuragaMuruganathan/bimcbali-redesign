"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Photo } from "@/components/Photo";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** A photo cut in flat slices that slide into line as it is scrolled into view. */
export function Slices({ name, alt, pos, sizes, n = 9, className = "" }: { name: string; alt: string; pos?: string; sizes?: string; n?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(gsap.utils.toArray<HTMLElement>(".slice", ref.current), {
        xPercent: (i) => [38, -24, 14, -46, 30, -12, 48, -32, 20][i % 9], ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top 100%", end: "top 14%", scrub: 0.4 },
      });
    });
  }, { scope: ref });
  return (
    <div ref={ref} className={`cell ${className}`}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="slice absolute inset-x-0 overflow-clip" style={{ top: `calc(${i} * 100% / ${n})`, height: `calc(100% / ${n} + 0.6px)` }}>
          <div className="absolute inset-x-0" style={{ top: `${-i * 100}%`, height: `${n * 100}%` }}><Photo name={name} alt={i ? "" : alt} pos={pos} sizes={sizes} /></div>
        </div>
      ))}
    </div>
  );
}
