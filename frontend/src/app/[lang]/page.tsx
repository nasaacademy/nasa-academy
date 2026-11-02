import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  ClipboardCheck,
  GraduationCap,
  MapPin,
  MessagesSquare,
  Monitor,
  PartyPopper,
  Phone,
  Presentation,
  Rocket,
  Users,
} from "lucide-react";
import { isLocale } from "@/lib/i18n";
import { COURSE_ICONS } from "./course-icons";
import { DICTIONARIES, type Dictionary } from "./dictionaries";
import { Header } from "./header";
import { Hero } from "./hero";
import { InstagramIcon, TelegramIcon } from "./icons";
import { COURSES, GALLERY, RESULTS, SITE, instagramUrl, telegramUrl } from "./site";

export default async function LandingPage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = DICTIONARIES[lang];

  return (
    <>
      <Header lang={lang} nav={t.nav} />
      <main>
        <Hero t={t.hero} />
        <Courses t={t.courses} />
        <Gallery t={t.gallery} />
        <Results t={t.results} courses={t.courses.items} />
        <Contact t={t.contact} address={SITE.address?.[lang] ?? null} />
      </main>
      <Footer t={t} />
    </>
  );
}

// ─── Shared ────────────────────────────────────────────────────────────────
function SectionHead({
  eyebrow,
  title,
  subtitle,
  dark,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  dark?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.12em] text-accent uppercase">
          <span className="size-1.5 rounded-full bg-accent" />
          {eyebrow}
        </p>
        <h2
          className={`mt-3 font-display text-3xl leading-tight font-semibold tracking-[-0.02em] sm:text-[2.6rem] ${dark ? "text-white" : "text-ink"}`}
        >
          {title}
        </h2>
        <p className={`mt-4 text-lg leading-relaxed ${dark ? "text-white/70" : "text-muted"}`}>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

const money = new Intl.NumberFormat("ru-RU");

// ─── Courses ───────────────────────────────────────────────────────────────
function Courses({ t }: { t: Dictionary["courses"] }) {
  return (
    <section id="kurslar" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6 lg:py-32">
      <SectionHead eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {COURSES.map(({ key, price }) => {
          const c = t.items[key];
          const Icon = COURSE_ICONS[key];
          const featured = key === "ielts";
          return (
            <li
              key={key}
              className={`group relative flex flex-col overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1 ${
                featured
                  ? "bg-primary text-white shadow-[0_24px_60px_-20px_#08539e]"
                  : "border border-line bg-white hover:border-primary/30 hover:shadow-[0_24px_60px_-28px_rgba(8,83,158,0.45)]"
              }`}
            >
              {featured && (
                <svg aria-hidden viewBox="0 0 100 100" className="absolute -top-10 -right-14 size-48 -rotate-[28deg] opacity-60">
                  <ellipse cx="50" cy="50" rx="48" ry="20" fill="none" stroke="#f63d23" strokeWidth="1.4" />
                </svg>
              )}
              <span
                className={`relative flex size-12 items-center justify-center rounded-2xl ${
                  featured ? "bg-white text-primary" : "bg-primary/[0.08] text-primary"
                }`}
              >
                <Icon size={22} />
              </span>
              <h3 className="relative mt-5 text-lg font-semibold">{c.name}</h3>
              <p className={`relative mt-2 text-[15px] leading-relaxed ${featured ? "text-white/75" : "text-muted"}`}>
                {c.text}
              </p>
              <div className="relative mt-4 flex flex-wrap gap-1.5">
                {c.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${featured ? "bg-white/15" : "bg-surface text-ink"}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div
                className={`relative mt-auto flex items-center justify-between gap-3 pt-6 ${featured ? "" : "border-line"}`}
              >
                <span className={`text-sm font-semibold ${featured ? "text-white" : "text-primary"}`}>
                  {price ? t.price(money.format(price)) : t.askPrice}
                </span>
                <a
                  href="#aloqa"
                  aria-label={`${t.more}: ${c.name}`}
                  className={`flex size-9 items-center justify-center rounded-full transition group-hover:rotate-45 ${
                    featured ? "bg-accent text-white" : "bg-surface text-ink group-hover:bg-accent group-hover:text-white"
                  }`}
                >
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ─── Gallery ───────────────────────────────────────────────────────────────
const GALLERY_ICONS = [Presentation, ClipboardCheck, Monitor, Users, Award, PartyPopper];
// Bento layout (4 columns on desktop): one big tile, a wide one beside it,
// two small ones under that, then two wide tiles across the bottom.
const GALLERY_SPANS = ["col-span-2 row-span-2", "col-span-2", "", "", "md:col-span-2", "md:col-span-2"];
const GALLERY_TINTS = [
  "from-[#08539e] to-[#031d3a]",
  "from-[#f63d23] to-[#b5200d]",
  "from-[#1d6fc2] to-[#08539e]",
  "from-[#0b3566] to-[#08539e]",
  "from-[#08539e] to-[#1d6fc2]",
  "from-[#c92a14] to-[#f63d23]",
];

function Gallery({ t }: { t: Dictionary["gallery"] }) {
  return (
    <section id="galereya" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-24 sm:px-6 lg:pb-32">
      <SectionHead eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle}>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
        >
          <InstagramIcon size={17} />
          {t.more}
        </a>
      </SectionHead>
      <div className="mt-12 grid auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-4 lg:auto-rows-[230px]">
        {GALLERY.map((photo, i) => {
          const Icon = GALLERY_ICONS[i % GALLERY_ICONS.length];
          const caption = t.captions[i] ?? "";
          return (
            <figure
              key={i}
              className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${GALLERY_TINTS[i % GALLERY_TINTS.length]} ${GALLERY_SPANS[i] ?? ""}`}
            >
              {photo.src ? (
                <Image
                  src={photo.src}
                  alt={caption}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <>
                  <div aria-hidden className="stars absolute inset-0 opacity-40" />
                  <Icon
                    aria-hidden
                    strokeWidth={1.2}
                    className="absolute -right-4 -bottom-4 size-40 text-white/15 transition duration-500 group-hover:scale-110 sm:size-48"
                  />
                </>
              )}
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-5 pt-12 text-[15px] font-semibold text-white">
                {caption}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}

// ─── Results ───────────────────────────────────────────────────────────────
const OUTCOME_ICONS = [Award, GraduationCap, MessagesSquare, Rocket];

function Results({ t, courses }: { t: Dictionary["results"]; courses: Dictionary["courses"]["items"] }) {
  return (
    <section id="natijalar" className="scroll-mt-20 px-2 sm:px-4">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-[#031d3a] px-4 py-24 sm:rounded-[3.5rem] sm:px-6 lg:py-32">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{ background: "radial-gradient(50% 60% at 85% 0%, #08539e 0%, transparent 70%)" }}
        />
        <div aria-hidden className="stars absolute inset-0 -z-10 opacity-40" />

        <div className="mx-auto max-w-7xl">
          <SectionHead eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} dark />

          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.outcomes.map((o, i) => {
              const Icon = OUTCOME_ICONS[i % OUTCOME_ICONS.length];
              return (
                <li key={o.title} className="relative rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10 backdrop-blur">
                  <span className="absolute top-6 right-6 font-display text-sm font-semibold text-white/30">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-white shadow-[0_12px_30px_-10px_#f63d23]">
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-white">{o.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/65">{o.text}</p>
                </li>
              );
            })}
          </ol>

          {RESULTS.length > 0 && (
            <>
              <h3 className="mt-16 font-display text-xl font-semibold text-white">{t.wall}</h3>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {RESULTS.map((r) => (
                  <li key={r.name + r.result} className="rounded-3xl bg-white p-5 text-ink">
                    {r.photo ? (
                      <Image src={r.photo} alt={r.name} width={64} height={64} className="size-16 rounded-full object-cover" />
                    ) : (
                      <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 font-display text-xl font-semibold text-primary">
                        {r.name[0]}
                      </span>
                    )}
                    <p className="mt-4 font-display text-2xl font-semibold text-primary">{r.result}</p>
                    <p className="mt-1 font-semibold">{r.name}</p>
                    <p className="text-sm text-muted">{courses[r.course].name}</p>
                  </li>
                ))}
              </ul>
            </>
          )}

          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-12 flex flex-col gap-6 rounded-3xl bg-white p-6 text-ink sm:flex-row sm:items-center sm:p-8"
          >
            <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#229ed9] text-white">
              <TelegramIcon size={32} />
            </span>
            <span className="flex-1">
              <span className="block text-xl font-semibold">{t.channel.title}</span>
              <span className="mt-1 block text-muted">{t.channel.text}</span>
            </span>
            <span className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-full bg-primary px-6 font-semibold text-white group-hover:bg-primary/90 sm:self-auto">
              {t.channel.action}
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── Contact ───────────────────────────────────────────────────────────────
function Contact({ t, address }: { t: Dictionary["contact"]; address: string | null }) {
  const cards = [
    {
      ...t.telegram,
      href: telegramUrl,
      handle: `@${SITE.telegram}`,
      icon: <TelegramIcon size={30} />,
      bg: "bg-[linear-gradient(135deg,#2aabee,#1c8fd0)]",
    },
    {
      ...t.instagram,
      href: instagramUrl,
      handle: `@${SITE.instagram}`,
      icon: <InstagramIcon size={28} />,
      bg: "bg-[linear-gradient(135deg,#feda75_0%,#fa7e1e_25%,#d62976_55%,#962fbf_80%,#4f5bd5_100%)]",
    },
  ];
  return (
    <section id="aloqa" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6 lg:py-32">
      <SectionHead eyebrow={t.eyebrow} title={t.title} subtitle={t.subtitle} />
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <a
            key={c.href}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative isolate flex min-h-80 flex-col overflow-hidden rounded-[2rem] p-7 text-white transition duration-300 hover:-translate-y-1 sm:p-9 ${c.bg}`}
          >
            <svg aria-hidden viewBox="0 0 100 100" className="absolute -right-16 -bottom-20 -z-10 size-80 -rotate-[28deg] opacity-30">
              <ellipse cx="50" cy="50" rx="48" ry="20" fill="none" stroke="#fff" strokeWidth="1" />
            </svg>
            <span className="flex size-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">{c.icon}</span>
            <span className="mt-auto pt-10 text-sm font-medium text-white/80">{c.text}</span>
            <span className="mt-1 font-display text-2xl font-semibold break-all sm:text-3xl">{c.handle}</span>
            <span className="mt-6 inline-flex h-12 items-center gap-2 self-start rounded-full bg-white px-6 font-semibold text-ink">
              {c.action}
              <ArrowUpRight size={18} className="transition-transform group-hover:rotate-45" />
            </span>
          </a>
        ))}
      </div>

      {(SITE.phone || address) && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {SITE.phone && (
            <a
              href={`tel:${SITE.phone.replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-4 rounded-3xl border border-line p-6 hover:border-primary"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                <Phone size={20} />
              </span>
              <span>
                <span className="block text-sm text-muted">{t.phone}</span>
                <span className="block text-lg font-semibold">{SITE.phone}</span>
              </span>
            </a>
          )}
          {address && (
            <div className="flex items-center gap-4 rounded-3xl border border-line p-6">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                <MapPin size={20} />
              </span>
              <span>
                <span className="block text-sm text-muted">{t.address}</span>
                <span className="block text-lg font-semibold">{address}</span>
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────
function Footer({ t }: { t: Dictionary }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Image src="/nasa_academy.svg" alt="NASA Academy" width={69} height={40} unoptimized className="h-10 w-auto" />
          <p className="text-sm text-muted">{t.footer.tagline}</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
          <a href="#kurslar" className="hover:text-primary">{t.nav.courses}</a>
          <a href="#galereya" className="hover:text-primary">{t.nav.gallery}</a>
          <a href="#natijalar" className="hover:text-primary">{t.nav.results}</a>
          <a href="#aloqa" className="hover:text-primary">{t.nav.contact}</a>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram"
            className="flex size-10 items-center justify-center rounded-full bg-surface text-ink hover:bg-primary hover:text-white"
          >
            <TelegramIcon size={18} />
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="flex size-10 items-center justify-center rounded-full bg-surface text-ink hover:bg-primary hover:text-white"
          >
            <InstagramIcon size={18} />
          </a>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-6 text-[13px] text-muted sm:px-6">
        <p>© NASA Academy. {t.footer.rights}</p>
        <Link href="/login" className="hover:text-ink">
          {t.footer.staff}
        </Link>
      </div>
    </footer>
  );
}
