import { Clock } from "@/components/Clock";
import { Doctors } from "@/components/Doctors";
import { Insurance } from "@/components/Insurance";
import { Journey, type Part } from "@/components/Journey";
import { Packages } from "@/components/Packages";
import { Photo } from "@/components/Photo";
import { Rooms } from "@/components/Rooms";
import { SeeDoctors } from "@/components/SeeDoctors";
import { Slices } from "@/components/Slices";
import { Cut, Slab } from "@/components/ui";
import { doctorGroups, doctors, insurers, packages } from "@/lib/data";
import { BODY, KUTA, SCREENS, SISTERS, tel, wa } from "@/lib/site";

const parts: Part[] = BODY.map((b) => {
  const team = doctors.filter((d) => d.group === b.group);
  return { ...b, count: team.length, faces: team.slice(0, 5).map((d) => d.slug) };
});

export default function Home() {
  return (
    <>
      <Journey parts={parts}>
        {SCREENS.map((s, i) => (
          <section key={s.id} id={s.id} className={`screen part ${i % 2 ? "part--flip on-dark bg-blue text-white" : "bg-white"}`} aria-labelledby={`${s.id}-h`}>
            <div className="part__photos">{s.photos.map((p) => <div key={p.name} className="cell"><Photo name={p.name} alt={p.alt} pos={p.pos} className={p.name === "icu-ventilator" ? "origin-[100%_0%] max-lg:scale-140" : ""} sizes={s.photos.length > 1 ? "(min-width:1024px) max(42vw, 70vh), max(50vw, 80vh)" : "(min-width:1024px) max(42vw, 140vh), max(140vw, 110vh)"} /></div>)}</div>
            <div className="part__text over">
              <h2 id={`${s.id}-h`} className="giant"><Cut>{s.word}</Cut></h2>
              <p className="text-[clamp(1.35rem,1.9vw,1.9rem)] font-semibold leading-tight">{s.line}</p>
              <div className="flex flex-wrap gap-(--seam)">
                <SeeDoctors group={s.group} tone={i % 2 ? "white" : "blue"}>{s.ask}</SeeDoctors>
                {s.id === "knees" && <Slab href="#packages" tone="deep">See the price</Slab>}
              </div>
            </div>
          </section>
        ))}
      </Journey>

      <section id="emergency" className="screen rest emergency on-dark bg-red text-white" aria-labelledby="em-h">
        <div className="relative overflow-clip max-lg:min-h-[50svh]"><Slices name="emergency-dept" alt="BIMC Kuta team rushing a patient into the emergency department" pos="100% 50%" sizes="(min-width:1024px) max(58vw, 140vh), max(100vw, 80vh)" className="!absolute inset-0 origin-top-right lg:scale-110" /></div>
        <div className="grid content-between justify-items-start gap-(--pad) p-(--pad) lg:order-first">
          <div>
            <h2 id="em-h" className="giant"><span className="sr-only">Emergency, </span><Cut>7 min</Cut></h2>
            <p className="mt-[0.35em] text-[clamp(1.7rem,min(3vw,5.4svh),3.2rem)] font-bold leading-[1.04] tracking-[-0.025em]">from the airport.<br />Open day and night.</p>
          </div>
          <Slab href={tel(KUTA.emergency)} icon="call" tone="white" big className="emergency__call">{KUTA.emergency}</Slab>
        </div>
      </section>

      <Doctors doctors={doctors} groups={doctorGroups} />
      <Packages packages={packages} />
      <Rooms />
      <Insurance insurers={insurers} />

      <section id="visit" className="screen screen--last rest grid gap-(--seam) bg-white lg:grid-cols-[1fr_1.15fr]" aria-labelledby="visit-h">
        <div className="on-dark flex flex-col justify-between gap-(--seam) bg-blue text-white">
          <div className="p-(--pad) pb-0">
            <p className="clock" aria-hidden><Clock /></p>
            <h2 id="visit-h" className="text-[clamp(1.35rem,1.9vw,1.9rem)] font-semibold leading-tight">in Bali, and we are open</h2>
          </div>
          <div className="grid gap-(--pad)"><p className="px-(--pad) text-[17px] leading-snug">Check-ups daily 08:00 to 18:00. Physiotherapy daily 09:00 to 17:00. Dentist Monday to Friday 09:00 to 17:00.<br />{SISTERS.map((s) => <span key={s.name} className="mr-4 inline-block">{s.name} <a href={tel(s.call)} className="num inline-block py-1.5 font-semibold underline underline-offset-4">{s.call}</a></span>)}</p>
          <div className="grid gap-(--seam)">
            <Slab href={tel(KUTA.call)} icon="call" tone="white" big>{KUTA.call}</Slab>
            <div className="grid grid-cols-2 gap-(--seam)"><Slab href={wa(KUTA.whatsapp)} icon="chat" tone="deep">WhatsApp</Slab><Slab href={KUTA.maps} tone="deep">Directions</Slab></div>
          </div></div>
        </div>
        <div className="cell min-h-[56svh] bg-sky lg:min-h-0"><iframe src={KUTA.embed} title="Map: BIMC Hospital Kuta" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" /></div>
      </section>
    </>
  );
}
