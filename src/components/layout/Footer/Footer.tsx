"use client";

import Link from "next/link";
import { Logo, Wordmark } from "@/components/ui/Logo";
import { GAMES } from "@/data/games";
import { ROUTES } from "@/lib/routes";
import { StatusPill, BackToTop } from "./FooterBits";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { rich } from "@/lib/rich";

/* `label` és una clau de traducció */
const PLATFORM_PUBLIC = [
  { href: ROUTES.home, label: "home" },
  { href: ROUTES.games, label: "games" },
];
const PLATFORM_MEMBER = [
  { href: ROUTES.missions, label: "missions" },
  { href: ROUTES.leaderboard, label: "leaderboard" },
  { href: ROUTES.shop, label: "shop" },
  { href: ROUTES.wallet, label: "wallet" },
];
const COMMUNITY_MEMBER = [{ href: ROUTES.community, label: "footer.link.communityForum" }];
const COMMUNITY = [
  { href: ROUTES.news, label: "footer.link.news" },
  { href: ROUTES.support, label: "footer.link.support" },
  { href: ROUTES.contact, label: "contact" },
];
const PROJECT = [
  { href: "/about-me", label: "aboutMe" },
  { href: "/team", label: "footer.link.teamCredits" },
  { href: "/about", label: "footer.link.whoWeAre" },
];
const LEGAL = [
  { href: "/terms", label: "footer.link.terms" },
  { href: "/privacy", label: "footer.link.privacy" },
];

function Col({ n, title, items }: { n: string; title: string; items: { href: string; label: string }[] }) {
  const { t, tr } = useLanguage();
  return (
    <div>
      <p className="label mb-5 flex items-center gap-3 border-b border-line-2 pb-3 text-dim">
        <span className="text-neon-violet">{n}</span>
        {title}
      </p>
      <ul className="space-y-2.5">
        {items.map((link) => (
          <li key={link.href + link.label}>
            <Link href={link.href} className="group inline-flex items-center gap-2 font-semibold text-fg/80 transition hover:text-neon-violet">
              <span className="h-[2px] w-0 bg-neon-violet transition-all duration-300 group-hover:w-4" aria-hidden />
              {tr(link.label, link.label)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const PLATFORM = user ? [...PLATFORM_PUBLIC, ...PLATFORM_MEMBER] : PLATFORM_PUBLIC;
  const COMMUNITY_ALL = user ? [...COMMUNITY_MEMBER, ...COMMUNITY] : COMMUNITY;
  const games = GAMES.filter((g) => g.slug !== "coming-soon").map((g) => ({ href: `/games/${g.slug}`, label: g.title }));
  return (
    <footer className="relative mt-10 overflow-hidden bg-void">
      <div className="stripe" aria-hidden />
      {/* banda de contacto */}
      <div className="border-b border-line-2">
        <div className="mx-auto flex max-w-[1800px] flex-wrap items-end justify-between gap-8 px-5 py-12 sm:px-10 xl:px-16">
          <div>
            <p className="kicker">{t("footer.ctaKicker")}</p>
            <p className="display mt-4 text-[clamp(2.6rem,6vw,5rem)]">{rich(t("footer.ctaTitle"))}</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href={ROUTES.contact} className="btn btn-primary">{t("footer.writeUs")}</Link>
            {user && <Link href={ROUTES.community} className="btn">{t("footer.goCommunity")}</Link>}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1800px] px-5 pb-8 pt-14 sm:px-10 xl:px-16">
        <div className="grid gap-12 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_0.8fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3" aria-label={t("footer.homeAria")}>
              <Logo className="h-12 w-12" />
              <Wordmark className="text-4xl" />
            </Link>
            <p className="mt-5 max-w-sm text-dim">
              {t("footer.about")}
            </p>
            <div className="mt-6">
            <StatusPill />
          </div>

          {/* Redes sociales */}
          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://www.instagram.com/nexora._platform/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Síguenos en Instagram"
              title="Instagram de NEXORA"
              className="group inline-flex h-11 w-11 items-center justify-center
                border border-line-2 bg-panel text-fg/70
                transition-all duration-300
                hover:-translate-y-1 hover:border-neon-violet
                hover:text-neon-violet hover:shadow-hard"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
          </div>
          <Col n="01" title={t("footer.col.platform")} items={PLATFORM} />
          <Col n="02" title={t("footer.col.games")} items={games} />
          <Col n="03" title={t("footer.col.community")} items={COMMUNITY_ALL} />
          <Col n="04" title={t("footer.col.project")} items={PROJECT} />
          <Col n="05" title={t("footer.col.legal")} items={LEGAL} />
        </div>

        {/* Crèdit del desenvolupador */}
        <Link
          href="/team"
          className="group mt-14 flex flex-wrap items-center gap-5 border border-line-2 bg-panel p-4 pr-6 transition hover:-translate-x-1 hover:-translate-y-1 hover:border-neon-violet hover:shadow-hard"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/team/aniol.jpg" alt={t("footer.devAlt")} className="h-16 w-16 border border-line-2 object-cover object-top" />
          <div className="min-w-0 flex-1">
            <p className="label text-neon-violet">{t("footer.devKicker")}</p>
            <p className="display mt-1 text-2xl sm:text-3xl">{t("footer.devTitle")}</p>
          </div>
          <span className="link-arrow !text-base">{t("footer.devLink")} <span aria-hidden>↗</span></span>
        </Link>

        <p
          aria-hidden
          className="display mt-12 select-none text-center text-[clamp(4rem,21vw,19rem)] leading-[0.8] text-transparent"
          style={{ WebkitTextStroke: "2px rgb(255 255 255 / 0.14)" }}
        >
          NEXORA
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line-2 pt-6 text-sm text-dim">
          <span>© {new Date().getFullYear()} NEXORA. {t("footer.rights")}</span>
          <span className="label">{t("footer.madeIn")} <Link href="/team" className="text-fg underline decoration-neon-violet decoration-2 underline-offset-4 hover:text-neon-violet">Aniol</Link></span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}