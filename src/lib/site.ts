// Vercel gives the live address at build time; NEXT_PUBLIC_SITE_URL overrides it for a custom domain.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || vercelUrl || "http://localhost:3000").replace(/\/+$/, "");

export const KUTA = {
  name: "BIMC Hospital Kuta",
  address: "Jl. Bypass Ngurah Rai No 100X, Kuta 80361, Bali",
  maps: "https://maps.app.goo.gl/csF9KSyEnYaaf3jaA",
  embed: "https://www.google.com/maps?q=BIMC%20Hospital%20Kuta%2C%20Jl.%20Bypass%20Ngurah%20Rai%20No%20100X%2C%20Kuta%2080361%2C%20Bali%2C%20Indonesia&z=16&hl=en&output=embed",
  emergency: "+62 812 3865 548",
  call: "+62 361 761 263",
  mcu: "+62 851 7961 6911",
  whatsapp: "+62 811 3960 8500",
  email: "admin@bimcbali.com",
  social: {
    facebook: "https://www.facebook.com/bimchospital.kuta/",
    instagram: "https://www.instagram.com/bimchospital.kuta/",
    linkedin: "https://www.linkedin.com/company/bimc-hospital-kuta/",
  },
} as const;

export const SISTERS = [
  { name: "BIMC Nusa Dua", call: "+62 361 3000 911" },
  { name: "BIMC Ubud", call: "+62 361 2091 030" },
] as const;

export const tel = (n: string) => `tel:${n.replace(/[^+\d]/g, "")}`;
export const wa = (n: string, text?: string) => `https://wa.me/${n.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const NAV = [
  ["Emergency", "emergency"], ["Doctors", "doctors"], ["Prices", "packages"], ["Rooms", "rooms"], ["Insurance", "insurance"], ["Visit", "visit"],
] as const;

/** Parts of the body that can be picked on the first screen. `from` and `to` are heights: 0 feet, 1 crown. 2 means arms and legs. */
export const BODY = [
  { label: "Head", group: "Brain and mind", from: 0.935, to: 1.01, top: "5%" },
  { label: "Eyes, ears, skin", group: "Eyes, ears, skin", from: 0.9, to: 0.935, top: "12.5%" },
  { label: "Teeth", group: "Dentistry", from: 0.862, to: 0.9, top: "20%" },
  { label: "Chest", group: "Heart and lungs", from: 0.7, to: 0.862, top: "31%" },
  { label: "Belly", group: "General medicine", from: 0.48, to: 0.7, top: "44%" },
  { label: "Bones and joints", group: "Bones and joints", from: 2, to: 2, top: "69%" },
];

export const SCREENS = [
  { id: "head", word: "Head", line: "Neuroscience Center, with a 128-slice CT scanner.", group: "Brain and mind", ask: "See brain doctors", photos: [{ name: "radiology-ct-scan", alt: "The 128-slice CT scanner at BIMC Kuta", pos: "70% 50%" }, { name: "radiology-review", alt: "Two BIMC doctors reading a scan", pos: "50% 25%" }] },
  { id: "chest", word: "Chest", line: "Intensive care, one nurse to one or two patients.", group: "Heart and lungs", ask: "See heart and lung doctors", photos: [{ name: "icu-ventilator", alt: "Nurse checking a ventilator in intensive care", pos: "100% 50%" }] },
  { id: "belly", word: "Belly", line: "Two operating rooms. A laboratory open 24 hours.", group: "General medicine", ask: "See general doctors", photos: [{ name: "operating-room", alt: "Operating room with surgical table and lights", pos: "50% 50%" }, { name: "lab", alt: "Laboratory team preparing samples", pos: "45% 40%" }] },
  { id: "knees", word: "Knees", line: "New knees, placed with a surgical robot.", group: "Bones and joints", ask: "See joint doctors", photos: [{ name: "tkr-robotic", alt: "Surgeons at BIMC Kuta during robotic knee surgery", pos: "18% 50%" }] },
];

export const ROOMS = [
  { name: "Single room", short: "Single", beds: "11 rooms", ratio: "1 nurse to 4", photo: "inpatient-single-room", alt: "Single room with a hospital bed and wooden floor", has: "TV, WiFi, mini-safe, bathroom amenities" },
  { name: "Shared room", short: "Shared", beds: "4 twin, 1 triple", ratio: "1 nurse to 4", photo: "ward-shared", alt: "Shared room with two hospital beds", has: "TV, WiFi, mini-safe, bathroom amenities" },
  { name: "ICU", short: "Intensive", beds: "4 beds, 1 isolation", ratio: "1 nurse to 1 or 2", photo: "icu-ward", alt: "Intensive care unit with monitored beds", has: "TV, WiFi, telephone, constant monitoring" },
] as const;
