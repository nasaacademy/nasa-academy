import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Unbounded } from "next/font/google";
import { LOCALES, isLocale } from "@/lib/i18n";
import { DICTIONARIES } from "./dictionaries";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600", "700"],
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = DICTIONARIES[lang];
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
    },
    openGraph: { title: meta.title, description: meta.description, images: ["/nasa_academy.png"] },
  };
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <div lang={lang} className={`site ${unbounded.variable} min-h-dvh bg-white text-ink`}>
      {children}
    </div>
  );
}
