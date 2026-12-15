"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react/dist/ssr";

const PAGES = { privacy: ["Privacy", "privacy-policy"], terms: ["Terms", "terms-and-conditions"] } as const;
type Key = keyof typeof PAGES;

const hold = (on: boolean) => {
  document.documentElement.style.overflow = on ? "hidden" : "";
  window.dispatchEvent(new CustomEvent("page-hold", { detail: on }));
};

/** Privacy and terms open over the page. The text is only fetched when asked for. */
export function Legal() {
  const box = useRef<HTMLDialogElement>(null);
  const [rows, setRows] = useState<string[][] | null>(null);

  const open = async (key: Key) => {
    const legal = (await import("@/data/legal.json")).default as Record<string, string[][]>;
    setRows(legal[PAGES[key][1]]);
    if (!box.current?.open) box.current?.showModal();
    box.current?.scrollTo(0, 0);
    hold(true);
    history.replaceState(null, "", `#${key}`);
  };
  const closed = () => {
    hold(false);
    history.replaceState(null, "", location.pathname);
  };
  useEffect(() => {
    const key = location.hash.slice(1);
    if (!(key in PAGES)) return;
    const t = setTimeout(() => open(key as Key), 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {(Object.keys(PAGES) as Key[]).map((k) => <button key={k} type="button" onClick={() => open(k)} className="min-h-11 underline underline-offset-4">{PAGES[k][0]}</button>)}
      <dialog ref={box} onClose={closed} onClick={(e) => e.target === box.current && box.current.close()} aria-label={rows?.[0][1]} className="legal m-auto h-[min(86svh,900px)] w-[min(860px,calc(100vw-10px))] overflow-y-auto overscroll-contain bg-white text-ink">
        <div className="on-dark sticky top-0 flex items-center justify-between gap-4 bg-blue px-(--pad) py-3 text-white">
          <p className="text-[clamp(1.4rem,2.4vw,2rem)] font-bold leading-tight">{rows?.[0][1]}</p>
          <button type="button" autoFocus onClick={() => box.current?.close()} aria-label="Close" className="-mr-2 grid size-12 shrink-0 place-items-center"><X size={28} weight="bold" aria-hidden /></button>
        </div>
        <div className="space-y-3 p-(--pad)">
          {rows?.slice(1).map(([tag, text], i) =>
            tag === "h2" ? <h2 key={i} className="pt-3 !text-[1.4rem] !leading-tight">{text}</h2>
            : tag === "li" ? <p key={i} className="flex gap-3 pl-1 before:mt-[11px] before:size-2 before:shrink-0 before:rounded-full before:bg-blue">{text}</p>
            : <p key={i}>{text}</p>)}
        </div>
      </dialog>
    </>
  );
}
