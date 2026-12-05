import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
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
        <About t={t.about} />
        <Courses t={t.courses} />
        <Gallery t={t.gallery} />
        <Results t={t.results} courses={t.courses.items} />
        <Contact t={t.contact} />
      </main>
      <Footer t={t} />
    </>
  );
}

// ─── Shared ────────────────────────────────────────────────────────────────
const WRAP = "mx-auto max-w-6xl px-5 sm:px-8";
const SECTION = "scroll-mt-16 py-24 lg:py-32";

function SectionHead({ title, subtitle, children }: { title: string; subtitle: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        <h2 className="text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance text-ink sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-pretty text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

const money = new Intl.NumberFormat("ru-RU");

// ─── About ─────────────────────────────────────────────────────────────────
function About({ t }: { t: Dictionary["about"] }) {
  return (
    <section id="biz" className={`${WRAP} ${SECTION} border-t border-line`}>
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHead title={t.title} subtitle={t.text} />
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8">
            {t.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end gap-1.5 border-t border-line pt-5">
                <dt className="text-sm leading-snug text-muted">{f.label}</dt>
                <dd className="text-2xl font-semibold tracking-[-0.02em] text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-surface">
          <Image
            src="/photos/building.jpg"
            alt={t.photoAlt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

// ─── Courses ───────────────────────────────────────────────────────────────
function Courses({ t }: { t: Dictionary["courses"] }) {
  return (
    <section id="kurslar" className={`${WRAP} ${SECTION} border-t border-line`}>
      <SectionHead title={t.title} subtitle={t.subtitle} />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COURSES.map(({ key, price }) => {
          const c = t.items[key];
          const Icon = COURSE_ICONS[key];
          return (
            <li key={key}>
              <a
                href="#aloqa"
                aria-label={`${t.more}: ${c.name}`}
                className="flex h-full flex-col rounded-2xl border border-line p-6 hover:border-faint"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-surface text-primary">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <h3 className="mt-5 text-lg font-semibold tracking-[-0.01em] text-ink">{c.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{c.text}</p>
                <p className="mt-3 text-sm text-faint">{c.tags.join(" · ")}</p>
                <span className="mt-auto pt-6">
                  <span className="flex items-center justify-between gap-3 border-t border-line pt-4 text-sm">
                    <span className="font-medium text-ink">{price ? t.price(money.format(price)) : t.askPrice}</span>
                    <ArrowRight size={17} className="text-muted" />
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ─── Gallery ───────────────────────────────────────────────────────────────
function Gallery({ t }: { t: Dictionary["gallery"] }) {
  return (
    <section id="galereya" className={`${WRAP} ${SECTION} border-t border-line`}>
      <SectionHead title={t.title} subtitle={t.subtitle}>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium text-ink hover:bg-surface"
        >
          <InstagramIcon size={17} />
          {t.more}
        </a>
      </SectionHead>
      <ul className="mt-12 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {GALLERY.map((photo, i) => {
          const caption = t.captions[i] ?? "";
          return (
            <li key={photo.src}>
              <figure>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
                  <Image
                    src={photo.src}
                    alt={caption}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                    style={photo.position ? { objectPosition: photo.position } : undefined}
                  />
                </div>
                <figcaption className="mt-3 text-[15px] text-ink">{caption}</figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ─── Results ───────────────────────────────────────────────────────────────
function Results({ t, courses }: { t: Dictionary["results"]; courses: Dictionary["courses"]["items"] }) {
  return (
    <section id="natijalar" className={`${SECTION} border-y border-line bg-sidebar`}>
      <div className={WRAP}>
        <SectionHead title={t.title} subtitle={t.subtitle} />

        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {t.outcomes.map((o, i) => (
            <li key={o.title} className="border-t border-line pt-6">
              <span className="text-sm text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-lg font-semibold tracking-[-0.01em] text-ink">{o.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{o.text}</p>
            </li>
          ))}
        </ol>

        {RESULTS.length > 0 && (
          <>
            <h3 className="mt-16 text-xl font-semibold tracking-[-0.02em] text-ink">{t.wall}</h3>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {RESULTS.map((r) => (
                <li key={r.name + r.result} className="rounded-2xl border border-line bg-white p-5">
                  {r.photo ? (
                    <Image src={r.photo} alt={r.name} width={56} height={56} className="size-14 rounded-full object-cover" />
                  ) : (
                    <span className="flex size-14 items-center justify-center rounded-full bg-surface text-lg font-medium text-muted">
                      {r.name[0]}
                    </span>
                  )}
                  <p className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-primary">{r.result}</p>
                  <p className="mt-1 font-medium text-ink">{r.name}</p>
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
          className="mt-16 flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 hover:border-faint sm:flex-row sm:items-center sm:p-8"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
            <TelegramIcon size={24} />
          </span>
          <span className="flex-1">
            <span className="block text-lg font-semibold tracking-[-0.01em] text-ink">{t.channel.title}</span>
            <span className="mt-1 block text-muted">{t.channel.text}</span>
          </span>
          <span className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-xl bg-primary px-5 text-[15px] font-medium text-white sm:self-auto">
            {t.channel.action}
            <ArrowRight size={18} />
          </span>
        </a>
      </div>
    </section>
  );
}

// ─── Contact ───────────────────────────────────────────────────────────────
function Contact({ t }: { t: Dictionary["contact"] }) {
  const rows: { icon: React.ReactNode; label: string; value: string; href?: string; action?: string }[] = [
    { icon: <Phone size={19} />, label: t.phone, value: SITE.phone, href: `tel:${SITE.phone.replace(/[^\d+]/g, "")}`, action: t.call },
    { icon: <TelegramIcon size={20} />, label: t.telegram.title, value: `@${SITE.telegram}`, href: telegramUrl, action: t.telegram.action },
    { icon: <InstagramIcon size={19} />, label: t.instagram.title, value: `@${SITE.instagram}`, href: instagramUrl, action: t.instagram.action },
    { icon: <MapPin size={19} />, label: t.address, value: SITE.address, href: SITE.mapUrl, action: t.map },
    { icon: <Clock size={19} />, label: t.hours, value: t.hoursValue },
  ];

  return (
    <section id="aloqa" className={`${WRAP} ${SECTION}`}>
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <SectionHead title={t.title} subtitle={t.subtitle} />
        <ul className="h-fit divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {rows.map((r) => {
            const inner = (
              <>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface text-ink">{r.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-muted">{r.label}</span>
                  <span className="block text-[17px] leading-snug font-medium text-pretty text-ink">{r.value}</span>
                </span>
                {r.href && (
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted">
                    <span className="hidden sm:inline">{r.action}</span>
                    <ArrowUpRight size={17} />
                  </span>
                )}
              </>
            );
            const row = "flex min-h-20 items-center gap-4 px-5 sm:px-6";
            return (
              <li key={r.label}>
                {r.href ? (
                  <a
                    href={r.href}
                    {...(r.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className={`${row} hover:bg-surface`}
                  >
                    {inner}
                  </a>
                ) : (
                  <div className={row}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────
function Footer({ t }: { t: Dictionary }) {
  const social = "flex size-11 items-center justify-center rounded-xl border border-line text-ink hover:bg-surface";
  return (
    <footer className="border-t border-line">
      <div className={`${WRAP} flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between`}>
        <div className="flex items-center gap-4">
          <Image src="/nasa_academy.svg" alt="NASA Academy" width={55} height={32} unoptimized className="h-8 w-auto" />
          <p className="text-sm text-muted">{t.footer.tagline}</p>
        </div>
        <nav className="flex flex-wrap gap-x-1 gap-y-1 text-sm">
          {(
            [
              ["#biz", t.nav.about],
              ["#kurslar", t.nav.courses],
              ["#galereya", t.nav.gallery],
              ["#aloqa", t.nav.contact],
            ] as const
          ).map(([href, label]) => (
            <a key={href} href={href} className="flex h-10 items-center rounded-xl px-3 text-muted hover:bg-surface hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={telegramUrl} target="_blank" rel="noopener noreferrer" aria-label="Telegram" className={social}>
            <TelegramIcon size={18} />
          </a>
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={social}>
            <InstagramIcon size={18} />
          </a>
        </div>
      </div>
      <div className={`${WRAP} flex flex-wrap items-center justify-between gap-3 border-t border-line py-6 text-[13px] text-muted`}>
        <p>© NASA Academy. {t.footer.rights}</p>
        <Link href="/login" className="flex h-10 items-center hover:text-ink">
          {t.footer.staff}
        </Link>
      </div>
    </footer>
  );
}
