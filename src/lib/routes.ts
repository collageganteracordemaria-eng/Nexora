export const ROUTES = {
  home: "/",
  games: "/games",
  leaderboard: "/leaderboard",
  missions: "/missions",
  community: "/community",
  contact: "/contact",
  support: "/support",
  news: "/news",
  forgot: "/forgot-password",
  reset: "/reset-password",
  discover: "/games",
  shop: "/shop",
  wallet: "/wallet",
  profile: "/profile",
  game: (slug: string) => `/games/${slug}`,
  santesTiles: "/games/santes-tiles",
  gegantsRunner: "/games/gegants-runner",
  login: "/login",
  register: "/register",
} as const;

export interface NavItem {
  href: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.home, label: "home" },
  { href: ROUTES.games, label: "games" },
  { href: ROUTES.missions, label: "missions" },
  { href: ROUTES.leaderboard, label: "leaderboard" },
  { href: ROUTES.community, label: "community" },
  { href: ROUTES.shop, label: "shop" },
  { href: ROUTES.wallet, label: "wallet" },
  { href: ROUTES.profile, label: "profile" },
];
