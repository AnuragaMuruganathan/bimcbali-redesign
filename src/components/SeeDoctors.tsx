"use client";
import { Slab, type Tone } from "@/components/ui";

/** Goes to the doctor wall with this group already picked out. */
export function SeeDoctors({ group, tone, children }: { group: string; tone: Tone; children: React.ReactNode }) {
  return <Slab href="#doctors" tone={tone} onClick={() => window.dispatchEvent(new CustomEvent("show-doctors", { detail: group }))}>{children}</Slab>;
}
