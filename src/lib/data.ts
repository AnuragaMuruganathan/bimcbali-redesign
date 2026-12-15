import "server-only";
import doctorsJson from "@/data/doctors.json";
import packagesJson from "@/data/packages.json";
import insurersJson from "@/data/insurers.json";

export type Doctor = { slug: string; name: string; role: string; group: string };
export type Package = { slug: string; title: string; price: string; image: string; includes: string[]; group: PackageGroup };
export type PackageGroup = "Surgery" | "Check-ups" | "Dental";
export type Insurer = { name: string; country: string; logo: string | null };

/* Specialties gathered under the words a patient would use */
const GROUPS: Record<string, string[]> = {
  "Bones and joints": ["Orthopedics", "Physical Medicine & Rehabilitation"],
  "Heart and lungs": ["Cardiology", "Thoracic & Cardiovascular Surgery", "Pulmonology"],
  "Brain and mind": ["Neurology", "Neurosurgery", "Psychiatry"],
  "General medicine": ["Internal Medicine", "Clinical Nutrition"],
  "Children and women": ["Pediatrics", "Obstetrics & Gynecology"],
  "Eyes, ears, skin": ["Ophthalmology", "ENT (Otorhinolaryngology)", "Dermatology"],
  "Surgery and anesthesia": ["General Surgery", "Plastic & Reconstructive Surgery", "Anesthesiology & Pain Management"],
  Dentistry: ["Dentistry & Oral Surgery"],
  Diagnostics: ["Radiology", "Clinical Microbiology", "Clinical Pathology"],
};
export const doctorGroups = Object.keys(GROUPS);

export const doctors: Doctor[] = doctorsJson
  .map((d) => {
    const group = doctorGroups.find((g) => GROUPS[g].includes(d.specialty));
    if (!group) throw new Error(`No group for ${d.specialty}`);
    return { slug: d.slug, name: d.name.split(",")[0], role: (d.title || d.specialty).replace(" – Craniomaxillofacial Consultant", ""), group };
  })
  .sort((a, b) => doctorGroups.indexOf(a.group) - doctorGroups.indexOf(b.group));

const ORDER: [PackageGroup, string[]][] = [
  ["Surgery", ["tkr-robotic", "hip-replacement", "arthroscopy"]],
  ["Check-ups", ["visa-medical", "mcu-comprehensive", "mcu-diamond", "mcu-ruby", "std-screening", "genomic-test", "influenza-vaccination"]],
  ["Dental", ["dental-scaling", "dental-date", "dental-whitening"]],
];
export const packages: Package[] = ORDER.flatMap(([group, slugs]) =>
  slugs.map((slug) => {
    const { title, price, image, includes } = packagesJson.find((p) => p.slug === slug)!;
    return { slug, title: title.replace("TKR Robotic Surgery", "Robotic Knee Replacement").replace("Medical Check-Up: ", "Check-Up, "), price, image: image.replace(/^\/img\/|\.webp$/g, "").replace(/^package-(tkr-robotic|visa-medical)$/, "$1"), includes, group };
  }),
);

export const insurers: Insurer[] = insurersJson.map(({ name, country, logo }) => ({ name, country, logo }));
