import type { Locale } from "@/lib/i18n";

/*
 * Facts about the center that are the same in every language.
 * Text for each language lives in dictionaries.ts.
 */
export const SITE = {
  telegram: "nasa_academy",
  instagram: "nasa_academy.uz",
  // Fill these in to show them in the contact section.
  phone: "+998 97 456 70 80", // e.g. "+998 90 123 45 67"
  address: "Buxoro tumani, Rabotiqalmoq MFY",
};

export const telegramUrl = `https://t.me/${SITE.telegram}`;
export const instagramUrl = `https://instagram.com/${SITE.instagram}`;

export type CourseKey =
  | "english"
  | "ielts"
  | "math"
  | "it"
  | "chemistry"
  | "biology"
  | "russian"
  | "history";

/** Monthly price in so'm (lowest group price); null hides the price. */
export const COURSES: { key: CourseKey; price: number | null }[] = [
  { key: "english", price: 300000 },
  { key: "ielts", price: 600000 },
  { key: "math", price: 300000 },
  { key: "it", price: 600000 },
  { key: "chemistry", price: 300000 },
  { key: "biology", price: 300000 },
  { key: "russian", price: 300000 },
  { key: "history", price: 600000 },
];

/**
 * Gallery photos, in order. Put files in public/gallery/ and set `src`
 * (e.g. "/gallery/lesson.jpg"). Captions come from the dictionary, by position.
 * Tiles without a photo show a branded placeholder.
 */
export const GALLERY: { src?: string }[] = [{}, {}, {}, {}, {}, {}];

/**
 * Real student results, shown as a "wall of fame" when the list isn't empty.
 * Example: { name: "Aziza K.", result: "IELTS 7.5", course: "ielts", photo: "/results/aziza.jpg" }
 */
export const RESULTS: {
  name: string;
  result: string;
  course: CourseKey;
  photo?: string;
}[] = [];
