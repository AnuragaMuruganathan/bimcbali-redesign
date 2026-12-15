"use client";
import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Smooth scroll, menu jumps and the headline slices. The page is complete without it. */
export function Motion({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ lerp: 0.11, prevent: (n) => !!n.closest("dialog, #mobile-menu, [data-scroll]") });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      const hold = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start());
      window.addEventListener("page-hold", hold);

      // Menu links glide to the section and leave keyboard focus there
      const jump = (e: MouseEvent) => {
        const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
        const to = link && document.getElementById(link.hash.slice(1));
        if (!to || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        history.pushState(null, "", link.hash);
        const head = document.querySelector("header")!.offsetHeight;
        // Wait two frames so the phone menu has let go of the page
        requestAnimationFrame(() => requestAnimationFrame(() => {
          lenis.start();
          const top = Math.round(to.getBoundingClientRect().top + window.scrollY) - head;
          const far = Math.abs(top - window.scrollY) / window.innerHeight;
          lenis.scrollTo(top, { duration: Math.min(2.2, 1 + far * 0.18), force: true, onComplete: () => {
            const off = to.getBoundingClientRect().top - head;
            if (Math.abs(off) > 2) lenis.scrollTo(window.scrollY + off, { duration: 0.3, force: true });
            to.tabIndex = -1;
            to.focus({ preventScroll: true });
          } });
        }));
      };
      document.addEventListener("click", jump);

      // Headlines below the first screen wait apart and slide into line when seen
      const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("cut--apart"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
      document.querySelectorAll(".cut:not(.cut--now)").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        el.classList.add("cut--apart");
        seen.observe(el);
      });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => {
        seen.disconnect();
        document.querySelectorAll(".cut--apart").forEach((el) => el.classList.remove("cut--apart"));
        document.removeEventListener("click", jump);
        window.removeEventListener("page-hold", hold);
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    });
    return () => mm.revert();
  }, []);

  return <MotionConfig reducedMotion="user" transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>{children}</MotionConfig>;
}
