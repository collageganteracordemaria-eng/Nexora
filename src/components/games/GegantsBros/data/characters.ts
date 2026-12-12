/** Personatges jugables. Els fitxers d'imatge es poden afegir més endavant sense tocar el motor. */
export type CharacterId = "geganta" | "manelo" | "toneta" | "robafaves" | "aliga";
export const CHARACTERS: Array<{
  id: CharacterId; name: string; sku: string | null; priceNC: number;
  history: string; ability: string; abilityDescription: string;
  frames: { idle: string; run1: string; run2: string; jump: string; hurt: string; prepare: string; use: string };
}> = [
  { id: "robafaves", name: "Robafaves", sku: null, priceNC: 0,
    history: "Cap de la Família Robafaves i figura inspirada en el rei Jaume I. Els gegants de Mataró estan documentats des de 1683.",
    ability: "Torbellí gegant", abilityDescription: "Un gran remolí que danya els enemics que tens a prop.",
    frames: { idle: "idle.webp", run1: "run-r1.webp", run2: "run-r2.webp", jump: "jump-r.webp", hurt: "hurt.webp", prepare: "special-prepare-1.webp", use: "special-use-1.webp" } },
  { id: "geganta", name: "La Geganta", sku: "gb-character-geganta", priceNC: 450,
    history: "Forma part de la Família Robafaves, documentada a Mataró des de finals del segle XVII. La figura actual ha passat per diverses construccions i restauracions.",
    ability: "Velo de flors", abilityDescription: "Crea un escut floral temporal que absorbeix un impacte.",
    frames: { idle: "idle.webp", run1: "run-r1.webp", run2: "run-r2.webp", jump: "jump-r.webp", hurt: "hurt.webp", prepare: "special-prepare-1.webp", use: "special-use-1.webp" } },
  { id: "manelo", name: "Maneló", sku: "gb-character-manelo", priceNC: 450,
    history: "És originari de Terrassa i es va incorporar a la Família Robafaves en casar-se amb la Toneta durant Les Santes de 1950.",
    ability: "Estocada del pergamí", abilityDescription: "Una embranzida frontal que colpeja els enemics i projectils.",
    frames: { idle: "idle.webp", run1: "run-r1.webp", run2: "run-r2.webp", jump: "jump-r.webp", hurt: "hurt.webp", prepare: "special-prepare-1.webp", use: "special-use-1.webp" } },
  { id: "toneta", name: "Toneta", sku: "gb-character-toneta", priceNC: 450,
    history: "Filla de Robafaves i la Geganta. El seu origen se situa tradicionalment el 1853; el nom prové de gegantona o gegantoneta.",
    ability: "Dansa de flors", abilityDescription: "Una dansa àgil que dona un impuls de velocitat i un salt extra.",
    frames: { idle: "idle.webp", run1: "run-r1.webp", run2: "run-r2.webp", jump: "jump-r.webp", hurt: "hurt.webp", prepare: "special-prepare-1.webp", use: "special-use-1.webp" } },
  { id: "aliga", name: "L'Àliga", sku: "gb-character-aliga", priceNC: 800,
    history: "Figura emblemàtica de Les Santes.",
    ability: "Tempesta de l'Àliga", abilityDescription: "Invoca vent i llamps i desplega les ales uns segons.",
    frames: { idle: "idle.webp", run1: "run-r1.webp", run2: "run-r2.webp", jump: "jump-r.webp", hurt: "hurt.webp", prepare: "special-prepare-1.webp", use: "special-use-1.webp" } },
];
export const CHARACTER_FRAME_GUIDE = "public/games/gegants-bros/characters/<id>/{preview,idle,run-r1,run-r2,run-l1,run-l2,jump-r,jump-l,hurt,special-prepare-1,special-prepare-2,special-use-1,special-use-2}.webp";

type ShopProduct = { sku: string; unlockId?: string; name?: string; game?: string };
export const isBrosProduct = (p: ShopProduct) => p.game === "gegants-bros" || /^gb[-_]/i.test(p.sku);
const ALIGA = /aliga|aguila/;
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Producto del Àliga de Gegants Bros, aunque en la tienda esté dado de alta con otro id. */
export const isBrosAliga = (p: ShopProduct) => isBrosProduct(p) && ALIGA.test(plain(`${p.unlockId ?? ""} ${p.sku} ${p.name ?? ""}`));
export function ownsBrosAliga(products: ShopProduct[], inventory: { sku: string; quantity: number }[]) {
  return inventory.some((i) => i.quantity > 0 && (products.some((p) => p.sku === i.sku && isBrosAliga(p)) || (/^gb[-_]/i.test(i.sku) && ALIGA.test(plain(i.sku)))));
}
