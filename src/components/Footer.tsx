import { FacebookLogo, InstagramLogo, LinkedinLogo } from "@phosphor-icons/react/dist/ssr";
import { Legal } from "@/components/Legal";
import { KUTA } from "@/lib/site";

const social = [[FacebookLogo, KUTA.social.facebook, "Facebook"], [InstagramLogo, KUTA.social.instagram, "Instagram"], [LinkedinLogo, KUTA.social.linkedin, "LinkedIn"]] as const;

export function Footer() {
  return (
    <footer className="on-dark bg-navy text-[17px] text-white">
      <div className="flex min-h-(--footer-h) flex-wrap items-center justify-between gap-(--seam) px-(--pad) py-5 lg:flex-nowrap lg:py-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- original logo file */}
        <img src="/brand/logo-white.png" alt="BIMC Hospital" width={720} height={226} loading="lazy" className="h-auto w-[124px] shrink-0" />
        <address className="leading-snug not-italic">{KUTA.address}<br /><a href={`mailto:${KUTA.email}`} className="inline-block py-1 underline underline-offset-4">{KUTA.email}</a></address>
        <div className="flex flex-wrap items-center gap-x-3"><span>© 2026 BIMC Hospital Bali</span><Legal /></div>
        <ul className="-mx-3 flex shrink-0">
          {social.map(([Icon, href, label]) => <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`BIMC Kuta on ${label}`} className="grid size-12 place-items-center transition-colors hover:text-sky-deep"><Icon size={26} weight="fill" aria-hidden /></a></li>)}
        </ul>
      </div>
    </footer>
  );
}
