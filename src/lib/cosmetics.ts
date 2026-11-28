/**
 * Cosmètics de la botiga que canvien la web de veritat.
 *
 * Hi ha tres "ranures" i en pots tenir una de cada alhora:
 *   - theme  → canvia els colors de TOTA la web (variables CSS de globals.css)
 *   - effect → efecte visual animat sobre la web (canvas)
 *   - frame  → marc al voltant de la teva foto de perfil
 *
 * Cada producte de la botiga (SKU) que és un cosmètic s'ha de registrar a COSMETICS.
 * Per afegir-ne un de nou: 1) afegeix el producte al backend (economy.service.ts),
 * 2) registra el seu SKU aquí, 3) afegeix el seu CSS a src/styles/cosmetics.css (temes i marcs)
 * o la seva animació a components/cosmetics/FxLayer.tsx (efectes).
 *
 * Què s'aplica i a qui: es guarda per usuari al navegador i només s'aplica si l'usuari TÉ el producte
 * (es comprova amb l'inventari del servidor), així que un cosmètic no comprat no es pot activar.
 */

export type Slot = "theme" | "effect" | "frame";

export type ThemeId = "midnight" | "sunset" | "ocean" | "matcha" | "sakura";
export type FrameId = "neon" | "gold" | "fire" | "rainbow";
export type EffectId = "stars" | "sparks" | "confetti" | "fireflies";

export type CosmeticDef =
  | { slot: "theme"; id: ThemeId; swatch: [string, string, string] }
  | { slot: "frame"; id: FrameId }
  | { slot: "effect"; id: EffectId; icon: string };

/** swatch = [fons, superfície, accent] només per dibuixar la previsualització a la botiga. */
export const COSMETICS: Record<string, CosmeticDef> = {
  // temes
  "night-theme": { slot: "theme", id: "midnight", swatch: ["#060814", "#0e1228", "#6366f1"] },
  "theme-sunset": { slot: "theme", id: "sunset", swatch: ["#12080e", "#221018", "#ff6234"] },
  "theme-ocean": { slot: "theme", id: "ocean", swatch: ["#050e14", "#0b1c28", "#14b8a6"] },
  "theme-matcha": { slot: "theme", id: "matcha", swatch: ["#080f0a", "#111e15", "#84cc16"] },
  "theme-sakura": { slot: "theme", id: "sakura", swatch: ["#140a12", "#261222", "#f472b6"] },
  // marcs de perfil
  "santes-neon": { slot: "frame", id: "neon" },
  "santes-gold": { slot: "frame", id: "gold" },
  "frame-fire": { slot: "frame", id: "fire" },
  "frame-rainbow": { slot: "frame", id: "rainbow" },
  // efectes
  "star-trail": { slot: "effect", id: "stars", icon: "★" },
  "fx-sparks": { slot: "effect", id: "sparks", icon: "🔥" },
  "fx-confetti": { slot: "effect", id: "confetti", icon: "🎉" },
  "fx-fireflies": { slot: "effect", id: "fireflies", icon: "✦" },
};

export const SLOT_BY_CATEGORY: Record<string, Slot> = { theme: "theme", effect: "effect", profile: "frame" };
export const isCosmetic = (sku: string) => sku in COSMETICS;

export type Equipped = Partial<Record<Slot, string>>; // slot -> sku

/** Identificador estable de l'usuari per guardar els seus cosmètics. */
export function cosmeticUserId(user: unknown): string {
  const u = user as { id?: string; _id?: string; email?: string } | null;
  return u ? String(u.id ?? u._id ?? u.email ?? "") : "";
}

const storageKey = (userId: string) => `nexora_cosmetics_v2:${userId}`;

export function getEquipped(userId: string | undefined | null): Equipped {
  if (!userId) return {};
  try { return JSON.parse(localStorage.getItem(storageKey(userId)) || "{}") as Equipped; } catch { return {}; }
}

/** Equipa (o treu, amb sku = null) un cosmètic i avisa a tota la web perquè s'actualitzi. */
export function setEquipped(userId: string, slot: Slot, sku: string | null) {
  const current = getEquipped(userId);
  if (sku) current[slot] = sku; else delete current[slot];
  try { localStorage.setItem(storageKey(userId), JSON.stringify(current)); } catch { /* sense emmagatzematge */ }
  window.dispatchEvent(new CustomEvent("nexora:cosmetics", { detail: { refresh: true } }));
}

const ATTR: Record<Slot, string> = { theme: "data-nx-theme", frame: "data-nx-frame", effect: "data-nx-effect" };

/** Escriu els cosmètics actius a <html>; el CSS i el canvas reaccionen a aquests atributs. */
export function applyToDocument(equipped: Equipped, owned: Set<string> | null) {
  const root = document.documentElement;
  (Object.keys(ATTR) as Slot[]).forEach((slot) => {
    const sku = equipped[slot];
    const def = sku ? COSMETICS[sku] : undefined;
    if (sku && def && def.slot === slot && owned?.has(sku)) root.setAttribute(ATTR[slot], def.id);
    else root.removeAttribute(ATTR[slot]);
  });
}

export function clearDocument() { applyToDocument({}, null); }

let previewTimer: ReturnType<typeof setTimeout> | null = null;
/** "Provar": aplica un cosmètic uns segons (sense tenir-lo) i després ho deixa com estava. */
export function previewCosmetic(sku: string, ms = 8000, onEnd?: () => void) {
  const def = COSMETICS[sku];
  if (!def) return;
  if (previewTimer) clearTimeout(previewTimer);
  document.documentElement.setAttribute(ATTR[def.slot], def.id);
  previewTimer = setTimeout(() => {
    previewTimer = null;
    window.dispatchEvent(new CustomEvent("nexora:cosmetics")); // torna a l'estat real
    onEnd?.();
  }, ms);
}
export function stopPreview() {
  if (previewTimer) { clearTimeout(previewTimer); previewTimer = null; }
  window.dispatchEvent(new CustomEvent("nexora:cosmetics"));
}