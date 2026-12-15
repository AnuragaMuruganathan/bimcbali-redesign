# BIMC Hospital Kuta

One-page site: Next.js 16, Tailwind CSS 4, GSAP, Framer Motion and Lenis. The 3D body is plain WebGL2, with no 3D library.

The idea: BIMC Kuta has a 128-slice CT scanner, so the page is a scan. A body made of 128 slices asks where it hurts, and scrolling moves the scan from head to knees. Everything else on the page moves in slices too.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Before going live

On Vercel the site address is picked up by itself. For a custom domain, set `NEXT_PUBLIC_SITE_URL` (used for the sitemap, search and sharing tags). Nothing else is needed: there is no form, database or server function. Booking opens WhatsApp with the message already written.

## Photos

`next.config.ts` has `images: { unoptimized: true }`, so Vercel Image Optimization is never used. Photos are resized once on this computer:

```bash
npm run images -- <folder with the original photos>
```

It writes one 800px and one 1600px WebP per photo. It also makes the doctor portraits (480px). The originals are in `archive/multi-page-version.zip` under `public/img`, the insurer logos in `archive/insurers`. Neither is deployed.

## The body

`public/body.bin` (27 KB) holds 128 cross-sections of the MakeHuman base mesh, which is free to use (CC0). To make it again:

```bash
python scripts/body.py <base.obj> public/body.bin
```

`src/lib/body.ts` draws it. `public/img/body.webp` is the still picture shown when WebGL or JavaScript is not available.

## Where things are

- `src/lib/site.ts`: phone numbers, menu, body parts, the four body screens, rooms
- `src/data/`: doctors, packages, insurers, privacy and terms
- `src/components/Journey.tsx`: the first five screens and where the body stands on each
- `src/components/Motion.tsx`: smooth scroll, menu jumps, headline slices
- `audit/ui-ux-audit.html`: the UI and UX audit of the previous design
- `archive/`: the two earlier versions, `sign-wall-version.zip` and `multi-page-version.zip`
