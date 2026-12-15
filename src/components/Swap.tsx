"use client";
import { useState } from "react";
import { Photo } from "@/components/Photo";

const N = 7;

/** A photo that changes: the next one slides in over the last one, slice by slice. */
export function Swap({ name, alt, pos, sizes }: { name: string; alt: string; pos?: string; sizes: string }) {
  const [{ now, was }, set] = useState({ now: { name, pos }, was: { name, pos } });
  if (now.name !== name) set({ now: { name, pos }, was: now });
  return (
    <div className="absolute inset-0 overflow-clip">
      <Photo name={was.name} alt="" pos={was.pos} sizes={sizes} />
      <div key={now.name} className="absolute inset-0">
        {Array.from({ length: N }, (_, i) => (
          <div key={i} className={`absolute inset-x-0 overflow-clip ${now.name === was.name ? "" : "room-slice"}`} style={{ top: `calc(${i} * 100% / ${N})`, height: `calc(100% / ${N} + 0.6px)`, "--i": i, "--from": i % 2 ? "-101%" : "101%" } as React.CSSProperties}>
            <div className="absolute inset-x-0" style={{ top: `${-i * 100}%`, height: `${N * 100}%` }}><Photo name={now.name} alt={i ? "" : alt} pos={now.pos} sizes={sizes} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
