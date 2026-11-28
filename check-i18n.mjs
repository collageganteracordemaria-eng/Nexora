// Uso: desde la carpeta frontend ->  node check-i18n.mjs
import { readFileSync, existsSync } from "node:fs";
const FILES = {
 "src/context/LanguageContext.tsx": [
  "export function useLanguage",
  3006
 ],
 "src/lib/rich.tsx": [
  "export function rich",
  858
 ],
 "src/data/updates.json": [
  "\"id\"",
  2349
 ],
 "src/data/update.ts": [
  "export function getLatestUpdates",
  2426
 ],
 "src/views/news/NewsView.tsx": [
  "export function NewsView",
  2940
 ],
 "src/app/news/page.tsx": [
  "NewsView",
  278
 ],
 "src/views/home/HomeView.tsx": [
  "export function HomeView",
  25489
 ],
 "src/components/home/MissionsTeaser.tsx": [
  "export function MissionsTeaser",
  1945
 ],
 "src/components/home/CommunityTeaser.tsx": [
  "export function CommunityTeaser",
  1827
 ],
 "src/components/home/HomeLeaderboard.tsx": [
  "export function LeaderboardTable",
  3446
 ],
 "src/components/home/CommunityVoices.tsx": [
  "export function CommunityVoices",
  3648
 ],
 "src/components/home/FeaturedCarousel.tsx": [
  "export function FeaturedCarousel",
  6840
 ],
 "src/components/home/SongsSlider.tsx": [
  "export function SongsSlider",
  8518
 ],
 "src/components/home/HeroPlay.tsx": [
  "export function HeroPlay",
  14812
 ],
 "src/components/ui/GameCard.tsx": [
  "export function GameCard",
  4702
 ],
 "src/components/layout/Footer/Footer.tsx": [
  "export function Footer",
  5891
 ],
 "src/components/layout/Footer/FooterBits.tsx": [
  "export function BackToTop",
  1444
 ],
 "src/components/layout/Splash/Splash.tsx": [
  "export function Splash",
  4125
 ],
 "src/components/shared/RequireAuth.tsx": [
  "export function AuthOnly",
  1600
 ],
 "src/views/team/TeamView.tsx": [
  "export function TeamView",
  12828
 ],
 "src/views/about-me/AboutMeView.tsx": [
  "export function AboutMeView",
  12588
 ],
 "src/app/team/page.tsx": [
  "TeamView",
  336
 ],
 "src/app/about-me/page.tsx": [
  "AboutMeView",
  308
 ],
 "src/views/contact/ContactView.tsx": [
  "export function ContactView",
  5842
 ],
 "src/views/shop/StoreView.tsx": [
  "useAutoTranslate",
  20007
 ],
 "src/components/ui/BuiltExplorer.tsx": [
  "export function BuiltExplorer",
  14013
 ],
 "src/components/ui/TechTree.tsx": [
  "export function TechTree",
  3062
 ],
 "src/components/ui/TechMap.tsx": [
  "export function TechMap",
  7777
 ],
 "src/app/api/translate/route.ts": [
  "export async function POST",
  18477
 ],
 "src/hooks/useAutoTranslate.ts": [
  "export function useAutoTranslate",
  6187
 ],
 "src/views/community/CommunityView.tsx": [
  "export function PostCard",
  9623
 ],
 "src/views/community/ThreadView.tsx": [
  "export function ThreadView",
  7754
 ],
 "src/views/missions/MissionsView.tsx": [
  "export function MissionsView",
  11318
 ],
 "src/components/games/SantesTiles/screens/MissionsPanel.tsx": [
  "export function MissionsPanel",
  5960
 ],
 "src/app/wallet/page.tsx": [
  "useAutoTranslate",
  7498
 ],
 "src/app/profile/page.tsx": [
  "nx-avatar",
  11316
 ],
 "src/lib/community.ts": [
  "export function timeAgo",
  1733
 ],
 "src/views/games/GamesView.tsx": [
  "export function GamesView",
  3035
 ],
 "src/views/game/GameView.tsx": [
  "export function GameView",
  1766
 ],
 "src/views/leaderboard/LeaderboardView.tsx": [
  "export function LeaderboardView",
  1533
 ],
 "src/app/leaderboard/page.tsx": [
  "LeaderboardView",
  312
 ],
 "public/db-translations.json": [
  "\"Tema Capvespre\"",
  33729
 ],
 "scripts/translate-db.mjs": [
  "translate-db",
  7614
 ],
 "src/lib/cosmetics.ts": [
  "export function applyToDocument",
  5155
 ],
 "src/styles/cosmetics.css": [
  "data-nx-theme",
  4750
 ],
 "src/components/cosmetics/FxLayer.tsx": [
  "export function FxLayer",
  7698
 ],
 "src/components/cosmetics/CosmeticPreview.tsx": [
  "export function CosmeticPreview",
  1783
 ],
 "src/components/layout/Main/CosmeticBootstrap.tsx": [
  "cosmeticUserId",
  1874
 ],
 "src/components/layout/Navbar/Navbar.tsx": [
  "nx-avatar",
  11699
 ],
 "src/components/avatar/AvatarBadge.tsx": [
  "nx-avatar",
  1227
 ],
 "src/i18n/ca/ca.json": [
  "\"shop.card.try\"",
  30153
 ],
 "src/i18n/es/es.json": [
  "\"shop.card.try\"",
  30503
 ],
 "src/i18n/en/en.json": [
  "\"shop.card.try\"",
  28943
 ],
 "src/i18n/fr/fr.json": [
  "\"shop.card.try\"",
  31344
 ],
 "src/i18n/de.json": [
  "\"shop.card.try\"",
  31182
 ]
};
let bad = 0;
for (const [path, [marker, size]] of Object.entries(FILES)) {
  if (!existsSync(path)) { console.log("FALTA      ", path); bad++; continue; }
  const text = readFileSync(path, "utf8").replace(/\r/g, "");
  const len = Buffer.byteLength(text, "utf8");
  if (!text.includes(marker)) { console.log("SIN EXPORT ", path, "(no contiene: " + marker + ")"); bad++; }
  else if (len !== size) { console.log("DISTINTO   ", path, "(tiene " + len + " bytes, deberia tener " + size + ")"); bad++; }
  else console.log("ok         ", path);
}
console.log(bad ? "\n" + bad + " archivo(s) con problemas: vuelve a copiarlos tal cual." : "\nTodo correcto.");