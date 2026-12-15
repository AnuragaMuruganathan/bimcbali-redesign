"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { List, Phone, X } from "@phosphor-icons/react/dist/ssr";
import { KUTA, NAV, tel } from "@/lib/site";

export function Header() {
  const [here, setHere] = useState("");
  const [menu, setMenu] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setHere(e.target.id)), { rootMargin: "-45% 0px -54% 0px" });
    document.querySelectorAll("main section[id]").forEach((s) => seen.observe(s));
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!menu) return;
    const hold = (on: boolean) => { document.documentElement.style.overflow = on ? "hidden" : ""; window.dispatchEvent(new CustomEvent("page-hold", { detail: on })); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); toggle.current?.focus(); } };
    const mq = window.matchMedia("(min-width: 1180px)");
    const off = () => mq.matches && setMenu(false);
    hold(true);
    document.addEventListener("keydown", key);
    mq.addEventListener("change", off);
    return () => { hold(false); document.removeEventListener("keydown", key); mq.removeEventListener("change", off); };
  }, [menu]);

  return (
    <header className="sticky top-0 z-50 h-(--header-h) bg-white">
      <div className="flex h-full items-center gap-2 pl-(--pad)">
        <a href="#home" onClick={() => setMenu(false)} aria-label="BIMC Hospital Kuta, top of the page" className="flex min-h-11 shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- original logo file */}
          <img src="/brand/logo.png" alt="BIMC Hospital" width={720} height={226} className="h-auto w-[clamp(92px,29vw,122px)] lg:w-[136px]" />
        </a>

        <nav aria-label="Main" className="ml-auto hidden self-stretch min-[1180px]:block">
          <ul className="flex h-full">
            {NAV.map(([label, id]) => (
              <li key={id} className="relative">
                <a href={`#${id}`} aria-current={here === id ? "location" : undefined} className={`flex h-full items-center px-[clamp(9px,1vw,17px)] text-[17px] font-medium outline-offset-[-4px] transition-colors hover:text-blue ${here === id ? "text-blue" : ""}`}>{label}</a>
                {here === id && <motion.span layoutId="here" className="absolute inset-x-[clamp(9px,1vw,17px)] bottom-0 h-[5px] bg-blue" transition={{ type: "spring", duration: 0.45, bounce: 0.12 }} />}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex h-full items-center max-[1179px]:ml-auto">
          <a href={tel(KUTA.emergency)} aria-label={`Call emergency, ${KUTA.emergency}`} className="slab slab--red h-full !min-h-0 text-[17px] max-[359px]:gap-2 max-[359px]:!px-3">
            <span className="min-[1180px]:hidden">Emergency</span><span className="num hidden min-[1180px]:inline">{KUTA.emergency}</span><Phone size={20} weight="fill" aria-hidden />
          </a>
          <button ref={toggle} type="button" className="grid h-full w-14 place-items-center min-[1180px]:hidden" aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu((v) => !v)}>
            {menu ? <X size={28} weight="bold" aria-hidden /> : <List size={28} weight="bold" aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.nav id="mobile-menu" aria-label="Mobile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.2 }}
            className="on-dark fixed inset-x-0 bottom-0 top-(--header-h) overflow-y-auto overscroll-contain bg-white min-[1180px]:hidden">
            <ul className="grid min-h-full auto-rows-fr gap-(--seam)">
              {NAV.map(([label, id], i) => (
                <motion.li key={id} className="grid" initial={{ opacity: 0, transform: "translateX(36px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} transition={{ delay: i * 0.035, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                  <a href={`#${id}`} onClick={() => setMenu(false)} className={`flex min-h-[54px] items-center px-(--pad) text-[clamp(1.5rem,7vw,2.1rem)] font-bold leading-none text-white outline-offset-[-6px] ${id === "emergency" ? "bg-red" : "bg-blue"}`}>{label}</a>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
