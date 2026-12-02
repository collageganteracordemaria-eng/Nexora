
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ScrollProgress } from "@/components/ui/Motion";
import { Logo, Wordmark } from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { NAV_ITEMS, ROUTES } from "@/lib/routes";
import { useLanguage, type Language } from "@/context/LanguageContext";
import { api } from "@/lib/api";

const INSTAGRAM_URL = "https://www.instagram.com/nexora.platform/";

const MAIN_LINKS = [
  ...NAV_ITEMS.filter((item) =>
    [
      ROUTES.home,
      ROUTES.games,
      ROUTES.missions,
      ROUTES.leaderboard,
      ROUTES.community,
      ROUTES.shop,
    ].includes(item.href as never),
  ),
  { href: "/about-me", label: "aboutMe" },
  { href: "/team", label: "team" },
];

function Coin() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#ffb020" />
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="none"
        stroke="#fff3c4"
        strokeWidth="1.4"
        opacity="0.7"
      />
      <path d="M8.5 16.5v-9h2l3 5v-5h2v9h-2l-3-5v5z" fill="#2a1800" />
    </svg>
  );
}

function InstagramLink({ mobile = false }: { mobile?: boolean }) {
  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Instagram de NEXORA"
      title="Síguenos en Instagram"
      className={`group inline-flex shrink-0 items-center justify-center gap-2 border border-line-2 bg-panel text-dim transition-all duration-300 hover:-translate-y-0.5 hover:border-neon-violet hover:text-neon-violet hover:shadow-hard ${
        mobile
          ? "h-11 rounded-xl px-3"
          : "h-10 w-10 rounded-lg"
      }`}
    >
      <svg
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
        <circle
          cx="17.5"
          cy="6.5"
          r="0.8"
          fill="currentColor"
          stroke="none"
        />
      </svg>

      {mobile && (
        <span className="text-sm font-bold">Instagram</span>
      )}
    </a>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { user, token, logout, isLoading } = useAuth();

  const contactLink = { href: ROUTES.contact, label: "contact" };

  const links = user
    ? [...MAIN_LINKS, contactLink]
    : [
        ...MAIN_LINKS.filter(
          (l) =>
            l.href === ROUTES.home ||
            l.href === ROUTES.games ||
            l.href === "/about-me" ||
            l.href === "/team",
        ),
        contactLink,
      ];

  const { language, setLanguage, t } = useLanguage();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [coinBalance, setCoinBalance] = useState<number | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<string>(
    user?.avatarUrl || user?.avatar || "",
  );
  const [scrolled, setScrolled] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!token) {
      setProfilePhoto("");
      return;
    }

    let alive = true;

    const loadProfilePhoto = () => {
      api
        .get<{ profileAvatarUrl?: string; avatar?: string }>("/users/me", {
          token,
        })
        .then((me) => {
          if (alive) {
            setProfilePhoto(
              me.profileAvatarUrl ||
                me.avatar ||
                user?.avatarUrl ||
                user?.avatar ||
                "",
            );
          }
        })
        .catch(() => {
          if (alive) {
            setProfilePhoto(user?.avatarUrl || user?.avatar || "");
          }
        });
    };

    loadProfilePhoto();
    window.addEventListener("nexora:profile", loadProfilePhoto);

    return () => {
      alive = false;
      window.removeEventListener("nexora:profile", loadProfilePhoto);
    };
  }, [token, pathname, user?.avatarUrl, user?.avatar]);

  // Saldo de monedas
  useEffect(() => {
    if (!token) {
      setCoinBalance(null);
      return;
    }

    let alive = true;

    const load = () => {
      api
        .get<{ balance: number }>("/economy/wallet", { token })
        .then((w) => alive && setCoinBalance(w.balance))
        .catch(() => alive && setCoinBalance(null));
    };

    load();
    window.addEventListener("nexora:wallet", load);

    return () => {
      alive = false;
      window.removeEventListener("nexora:wallet", load);
    };
  }, [token, pathname]);

  // Idioma del usuario
  useEffect(() => {
    if (token) {
      api
        .get<{ language?: Language }>("/users/me", { token })
        .then((me) => {
          if (me.language) setLanguage(me.language);
        })
        .catch(() => undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileOpen) return;

    const onDown = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", onDown);

    return () => document.removeEventListener("mousedown", onDown);
  }, [profileOpen]);

  function changeLanguage(value: Language) {
    setLanguage(value);

    if (token) {
      api
        .patch("/users/preferences", { language: value }, { token })
        .catch(() => undefined);
    }
  }

  const LanguageSelect = ({ className = "" }: { className?: string }) => (
    <select
      aria-label="Idioma"
      value={language}
      onChange={(e) => changeLanguage(e.target.value as Language)}
      className={`cursor-pointer rounded-lg border border-line-2 bg-panel px-2 py-1.5 font-display text-xs font-bold uppercase tracking-widest text-fg outline-none transition hover:border-neon-violet/70 focus:border-neon-cyan ${className}`}
      style={{ borderColor: "var(--line-2)" }}
    >
      <option value="ca">CA</option>
      <option value="es">ES</option>
      <option value="en">EN</option>
      <option value="fr">FR</option>
      <option value="de">DE</option>
    </select>
  );

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const coinText =
    coinBalance === null
      ? "NC"
      : `${coinBalance.toLocaleString("es-ES")} NC`;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled || menuOpen
          ? "border-line-2 bg-void"
          : "border-line bg-void/95"
      }`}
    >
      <ScrollProgress />

      <div className="mx-auto flex h-[68px] max-w-[1800px] items-center gap-5 px-5 sm:px-10">
        {/* Logo */}
        <Link
          href={ROUTES.home}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="NEXORA, inici"
        >
          <Logo className="h-10 w-10" />
          <Wordmark className="text-[1.6rem]" />
        </Link>

        {/* Navegación escritorio */}
        <nav
          className="ml-4 hidden items-center gap-0.5 xl:flex"
          aria-label="Principal"
        >
          {links.map((link) => {
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative px-3 py-2 font-display text-[1rem] font-bold uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "text-fg before:mr-1 before:text-neon-violet before:content-['▸']"
                    : "text-dim hover:text-fg"
                }`}
              >
                {t(link.label)}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-[3px] bg-neon-violet" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Controles escritorio */}
        <div className="ml-auto hidden items-center gap-3 xl:flex">
          <InstagramLink />

          <LanguageSelect />

          {user && (
            <Link
              href={ROUTES.wallet}
              className="tag tag-amber gap-2 !px-3 !py-1.5 !text-xs transition hover:bg-neon-amber/20"
              aria-label="Moneder"
            >
              <Coin />
              {coinText}
            </Link>
          )}

          {!isLoading && user ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((v) => !v)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-md border bg-panel py-1 pl-1 pr-3 text-sm font-bold transition hover:border-neon-violet"
                style={{ borderColor: "var(--line-2)" }}
              >
                <span className="nx-avatar display grid h-8 w-8 place-items-center overflow-hidden rounded-lg bg-neon-violet text-lg text-white">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </span>
                {user.name.split(" ")[0]}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="panel absolute right-0 mt-3 w-56 border-line-2 p-2 shadow-hard"
                >
                  <Link
                    role="menuitem"
                    href="/profile"
                    className="block rounded-lg px-3 py-2.5 text-sm font-bold hover:bg-white/5"
                  >
                    {t("profile")}
                  </Link>
                  <Link
                    role="menuitem"
                    href="/profile#settings"
                    className="block rounded-lg px-3 py-2.5 text-sm font-bold hover:bg-white/5"
                  >
                    {t("settings")}
                  </Link>
                  <Link
                    role="menuitem"
                    href="/wallet"
                    className="block rounded-lg px-3 py-2.5 text-sm font-bold hover:bg-white/5"
                  >
                    {t("wallet")}
                  </Link>
                  <Link
                    role="menuitem"
                    href="/shop"
                    className="block rounded-lg px-3 py-2.5 text-sm font-bold hover:bg-white/5"
                  >
                    {t("shop")}
                  </Link>
                  <button
                    role="menuitem"
                    onClick={logout}
                    className="mt-1 w-full rounded-lg border-t border-line px-3 py-2.5 text-left text-sm font-bold text-neon-pink hover:bg-neon-pink/10"
                  >
                    Tancar sessió
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href={ROUTES.login} className="btn btn-sm">
                Entrar
              </Link>
              <Link href={ROUTES.register} className="btn btn-sm btn-primary">
                Crear compte
              </Link>
            </>
          )}
        </div>

        {/* Botón menú móvil */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Tancar menú" : "Obrir menú"}
          aria-expanded={menuOpen}
          className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-xl border bg-panel transition hover:border-neon-violet/70 xl:hidden"
          style={{ borderColor: "var(--line-2)" }}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path d="M5 5l14 14M19 5L5 19" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Menú móvil */}
      {menuOpen && (
        <div className="border-t border-line bg-void/95 px-5 pb-6 pt-4 xl:hidden">
          <nav className="flex flex-col gap-2" aria-label="Menú mòbil">
            {[
              ...links,
              ...(user
                ? NAV_ITEMS.filter(
                    (i) =>
                      i.href === ROUTES.wallet ||
                      i.href === ROUTES.profile,
                  )
                : []),
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`display rounded-xl border px-4 py-3 text-2xl transition ${
                  isActive(link.href)
                    ? "border-neon-violet/70 bg-neon-violet/15 text-fg"
                    : "border-line bg-panel text-dim"
                }`}
              >
                {t(link.label)}
              </Link>
            ))}
          </nav>

          {/* Controles móvil */}
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            {user && (
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 text-sm font-bold"
              >
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt=""
                    className="nx-avatar h-9 w-9 rounded-lg object-cover"
                  />
                ) : (
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-neon-violet text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span>{user.name.split(" ")[0]}</span>
              </Link>
            )}

            <InstagramLink mobile />

            <LanguageSelect />

            {user && (
              <span className="tag tag-amber gap-2 !py-1.5 !text-xs">
                <Coin />
                {coinText}
              </span>
            )}

            {!isLoading && user ? (
              <button
                onClick={logout}
                className="btn btn-sm ml-auto"
              >
                Tancar sessió
              </button>
            ) : (
              <>
                <Link
                  href={ROUTES.login}
                  className="btn btn-sm ml-auto"
                >
                  Entrar
                </Link>
                <Link
                  href={ROUTES.register}
                  className="btn btn-sm btn-primary"
                >
                  Crear compte
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
