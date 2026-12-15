import { ArrowRight, Phone, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";

const ICONS = { call: [Phone, "fill"], chat: [WhatsappLogo, "fill"], go: [ArrowRight, "bold"] } as const;
export type Tone = "blue" | "red" | "white" | "deep";

/** The one button shape: a flat slice. Its hover colour arrives in three slices. */
export function Slab({ href, icon = "go", tone = "blue", big = false, className = "", onClick, children }: { href: string; icon?: keyof typeof ICONS; tone?: Tone; big?: boolean; className?: string; onClick?: () => void; children: React.ReactNode }) {
  const [Icon, weight] = ICONS[icon];
  const out = href.startsWith("http");
  return (
    <a href={href} onClick={onClick} {...(out && { target: "_blank", rel: "noopener noreferrer" })} className={`slab slab--${tone} ${big ? "slab--big" : ""} ${className}`}>
      <span className="num">{children}</span><Icon size={big ? 30 : 22} weight={weight} aria-hidden className="shrink-0" />
    </a>
  );
}

/** A headline cut in three slices that slide into line. */
export const Cut = ({ children }: { children: string }) => <span className="cut" data-t={children}><span>{children}</span></span>;
