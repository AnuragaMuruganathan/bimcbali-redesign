import manifest from "@/data/images.json";

const sizesOf = manifest as unknown as Record<string, [number, number, number]>;

/** A photo prepared by scripts/images.mjs: served as a plain file, 800px or full size, whichever fits. */
export function Photo({ name, alt, sizes = "100vw", pos, eager = false, className = "" }: { name: string; alt: string; sizes?: string; pos?: string; eager?: boolean; className?: string }) {
  const [w, h, small] = sizesOf[name];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- files are pre-sized, see scripts/images.mjs
    <img
      src={`/img/${name}.webp`} srcSet={small ? `/img/${name}-s.webp ${small}w, /img/${name}.webp ${w}w` : undefined} sizes={small ? sizes : undefined}
      width={w} height={h} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async"
      className={`absolute inset-0 size-full object-cover ${className}`} style={pos ? { objectPosition: pos } : undefined}
    />
  );
}
