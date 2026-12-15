"use client";
/* eslint-disable @next/next/no-img-element -- portraits are pre-sized by scripts/images.mjs */
import { useEffect, useRef, useState } from "react";
import { createBody, type Body, type Inks, type Pose } from "@/lib/body";
import { Slab } from "@/components/ui";
import { KUTA, tel, wa } from "@/lib/site";

export type Part = { label: string; group: string; from: number; to: number; top: string; count: number; faces: string[] };

/* One pose per screen: the whole body, then head, chest, belly and knees */
const WIDE: Pose[] = [
  { x: 0.6, y: 0.515, size: 0.9, at: 0.5, yaw: 0.42, open: 0 },
  { x: 0.5, y: 0.5, size: 3.9, at: 0.925, yaw: -0.6, open: 0.012 },
  { x: 0.45, y: 0.5, size: 1.9, at: 0.72, yaw: 0.5, open: 0.02 },
  { x: 0.55, y: 0.5, size: 2.1, at: 0.56, yaw: -0.5, open: 0.03 },
  { x: 0.45, y: 0.54, size: 2.5, at: 0.27, yaw: 0.75, open: 0.02 },
];
const TALL: Pose[] = [
  { x: 0.74, y: 0.5, size: 0.62, at: 0.5, yaw: 0.42, open: 0 },
  { x: 0.62, y: 0.33, size: 2, at: 0.925, yaw: -0.6, open: 0.012 },
  { x: 0.74, y: 0.36, size: 1.1, at: 0.74, yaw: 0.5, open: 0.02 },
  { x: 0.64, y: 0.32, size: 1.25, at: 0.57, yaw: -0.5, open: 0.03 },
  { x: 0.6, y: 0.32, size: 1.35, at: 0.28, yaw: 0.75, open: 0.02 },
];
const ON_BLUE: Inks = [[1, 1, 1], [0.82, 0.91, 0.97], [0.36, 0.62, 0.83]];
const ON_WHITE: Inks = [[0.16, 0.53, 0.82], [0.012, 0.376, 0.663], [0.012, 0.18, 0.33]];

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function Journey({ parts, children }: { parts: Part[]; children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [still, setStill] = useState(false);
  const want = useRef<number | null>(null);
  useEffect(() => { want.current = picked; }, [picked]);

  useEffect(() => {
    const root = wrap.current!, cv = canvas.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let body: Body | null = null, frame = 0, gone = false, visible = true;
    let height = 1, start = 0, last = window.scrollY;
    const s = { twist: 0, near: 0, nearY: 0.5, mx: 0, my: 0, pick: 0, range: [2, 2] as [number, number], born: 0 };

    const measure = () => {
      height = cv.clientHeight;
      start = root.getBoundingClientRect().top + window.scrollY - document.querySelector("header")!.offsetHeight;
      body?.resize();
    };
    const poseNow = () => {
      const set = window.innerWidth >= 1024 ? WIDE : TALL;
      const screens = [...root.querySelectorAll<HTMLElement>("section")];
      const p = window.scrollY - start;
      let i = 0;
      while (i < screens.length - 1 && screens[i + 1].offsetTop <= p) i++;
      const next = screens[i + 1];
      const t = next ? (p - screens[i].offsetTop) / (next.offsetTop - screens[i].offsetTop) : 0;
      const e = calm ? Math.round(t) : ease(Math.min(1, Math.max(0, (t - 0.04) / 0.72)));
      const [a, b] = [set[i], set[Math.min(set.length - 1, i + 1)]];
      const pose = Object.fromEntries((Object.keys(a) as (keyof Pose)[]).map((k) => [k, mix(a[k], b[k], e)])) as Pose;
      return { pose, i, edge: next ? next.offsetTop - p : 1e5 };
    };
    const tick = (now: number) => {
      frame = 0;
      if (!body || gone) return;
      if (!s.born) s.born = now;
      const v = window.scrollY - last;
      last = window.scrollY;
      const target = want.current === null ? null : parts[want.current];
      if (target) s.range = [target.from, target.to];
      s.pick = calm ? (target ? 1 : 0) : mix(s.pick, target ? 1 : 0, 0.14);
      s.twist = calm ? 0 : mix(s.twist, Math.max(-1.6, Math.min(1.6, v * 0.035)), 0.1);
      s.near = mix(s.near, s.my, 0.12);
      const { pose, i, edge } = poseNow();
      if (!calm) pose.yaw += Math.sin(now / 2600) * 0.09 + s.mx * 0.22;
      const blue = i % 2 === 0;
      body.draw({
        pose, twist: s.twist, intro: calm ? 1 : Math.min(1, (now - s.born) / 2100),
        pick: [s.range[0], s.range[1], i === 0 ? s.pick : s.pick * Math.max(0, 1 - (window.scrollY - start) / height)],
        near: [s.nearY, calm ? 0 : s.near], edge: edge > height - 14 ? 1e5 : edge, above: blue ? ON_BLUE : ON_WHITE, below: blue ? ON_WHITE : ON_BLUE,
      });
      if (visible && !document.hidden && !calm) frame = requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame && visible) frame = requestAnimationFrame(tick); };

    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    const size = new ResizeObserver(() => { measure(); wake(); });
    const point = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      s.mx = (e.clientX - r.left) / r.width - 0.5;
      const h = body?.hit(e.clientX - r.left, e.clientY - r.top, poseNow().pose);
      s.my = h && e.pointerType === "mouse" ? 1 : 0;
      if (h) s.nearY = h.y;
      root.style.cursor = h && window.scrollY - start < height * 0.4 ? "pointer" : "";
    };
    const tap = (e: MouseEvent) => {
      if ((e.target as Element).closest("a,button") || window.scrollY - start > height * 0.4) return;
      const r = cv.getBoundingClientRect();
      const h = body?.hit(e.clientX - r.left, e.clientY - r.top, poseNow().pose);
      if (!h) return;
      const limb = h.y < 0.48 || Math.abs(h.x) > 0.13;
      const k = limb ? parts.length - 1 : parts.findIndex((q) => h.y >= q.from && h.y <= q.to);
      if (k >= 0) setPicked(k);
    };

    createBody(cv).then((b) => {
      if (gone) return b?.free();
      if (!b) return setStill(true);
      body = b;
      measure();
      wake();
      (window as unknown as { __body?: boolean }).__body = true;
    }).catch(() => setStill(true));
    seen.observe(root);
    size.observe(cv);
    size.observe(document.documentElement);
    root.addEventListener("pointermove", point, { passive: true });
    root.addEventListener("click", tap);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("part", wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect(); size.disconnect();
      root.removeEventListener("pointermove", point);
      root.removeEventListener("click", tap);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("part", wake);
      document.removeEventListener("visibilitychange", wake);
      body?.free();
    };
  }, [parts]);
  useEffect(() => { window.dispatchEvent(new Event("part")); }, [picked]);

  const part = picked === null ? null : parts[picked];
  return (
    <div ref={wrap} className="journey">
      <div className="stage" aria-hidden><div>
        <canvas ref={canvas} className="size-full" />
        {still && <img src="/img/body.webp" alt="" className="absolute left-[60%] top-[5%] h-[90%] -translate-x-1/2 max-lg:left-[72%] max-lg:top-[19%] max-lg:h-[62%]" />}
        <noscript><img src="/img/body.webp" alt="" className="absolute left-[60%] top-[5%] h-[90%] -translate-x-1/2 max-lg:left-[72%] max-lg:top-[19%] max-lg:h-[62%]" /></noscript>
      </div></div>

      <section id="home" className="screen on-dark bg-blue text-white" aria-labelledby="home-h">
        <div className="over flex min-h-(--frame) flex-col justify-between lg:h-full lg:min-h-0">
          <h1 id="home-h" className="w-fit p-(--pad) pb-0"><span className="cut cut--now" data-t="Where does it hurt?"><span>Where does it hurt?</span></span></h1>

          <ul className="parts" aria-label="Choose a part of the body">
            {parts.map((p, i) => (
              <li key={p.label} style={{ "--top": p.top, "--i": i } as React.CSSProperties}>
                <button type="button" aria-pressed={picked === i} onClick={() => setPicked(i)} onMouseEnter={() => setPicked(i)}>{p.label}</button>
              </li>
            ))}
          </ul>

          <div className="answer" aria-live="polite">
            {part ? (
              <div key={part.label} className="answer__in">
                <p className="text-[clamp(1.35rem,1.9vw,1.9rem)] font-semibold leading-tight max-sm:max-w-[13ch]">{part.count} doctors for {part.group.toLowerCase()}</p>
                <ul className="mt-[5px] flex gap-(--seam)" aria-hidden>{part.faces.map((f, i) => <li key={f} className={`${i > 2 ? "max-sm:hidden" : ""} overflow-clip size-[clamp(52px,5.4vw,84px)] bg-sky`}><img src={`/img/doctors/${f}.webp`} alt="" width={480} height={585} className="size-full origin-[50%_12%] scale-[1.45] object-cover object-top mix-blend-multiply" /></li>)}</ul>
                <div className="mt-[5px] flex flex-wrap gap-(--seam)">
                  <Slab href={wa(KUTA.whatsapp, `Hello BIMC Kuta, I need a doctor for ${part.group.toLowerCase()}.`)} icon="chat" tone="white">Ask on WhatsApp</Slab>
                  <Slab href="#doctors" tone="deep" onClick={() => window.dispatchEvent(new CustomEvent("show-doctors", { detail: part.group }))}>See them all</Slab>
                </div>
              </div>
            ) : (
              <div className="answer__in">
                <p className="max-w-[13ch] sm:max-w-[22ch] text-[clamp(1.35rem,1.9vw,1.9rem)] font-semibold leading-tight">Tap the body. We are open day and night.</p>
                <div className="mt-[14px]"><Slab href={tel(KUTA.emergency)} icon="call" tone="red">Emergency {KUTA.emergency}</Slab></div>
              </div>
            )}
          </div>
        </div>
      </section>
      {children}
    </div>
  );
}
