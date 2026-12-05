/*
 * Facts about the center that are the same in every language.
 * Text for each language lives in dictionaries.ts.
 */
export const SITE = {
  telegram: "nasa_academy",
  instagram: "nasa_academy.uz",
  phone: "+998 97 456 70 80",
  // Shown as written; the map link opens the exact spot.
  address: "Dehoji qishlog'i, Rabotiqalmoq MFY, Buxoro tumani",
  mapUrl: "https://maps.google.com/?q=39.8124548,64.34597",
};

export const telegramUrl = `https://t.me/${SITE.telegram}`;
export const instagramUrl = `https://instagram.com/${SITE.instagram}`;

export type CourseKey = "it" | "english" | "math" | "science" | "languages" | "history";

/** Monthly price in so'm (lowest group price); null hides the price. */
export const COURSES: { key: CourseKey; price: number | null }[] = [
  { key: "english", price: 300000 },
  { key: "it", price: 600000 },
  { key: "math", price: 300000 },
  { key: "science", price: 300000 },
  { key: "languages", price: 300000 },
  { key: "history", price: 600000 },
];

/**
 * Gallery photos, in order. Files live in public/photos/.
 * Captions come from the dictionary, by position.
 * `position` is the CSS object-position for photos that crop badly from the centre.
 */
export const GALLERY: { src: string; position?: string }[] = [
  { src: "/photos/students.jpg" },
  { src: "/photos/ielts-marathon.jpg", position: "50% 70%" },
  { src: "/photos/classroom.jpg" },
  { src: "/photos/youth-marathon.jpg" },
  { src: "/photos/development-plan.jpg" },
  { src: "/photos/visit.jpg", position: "50% 35%" },
];

/**
 * Real student results, shown as a "wall of fame" when the list isn't empty.
 * Example: { name: "Aziza K.", result: "IELTS 7.5", course: "english", photo: "/results/aziza.jpg" }
 */
export const RESULTS: {
  name: string;
  result: string;
  course: CourseKey;
  photo?: string;
}[] = [];
