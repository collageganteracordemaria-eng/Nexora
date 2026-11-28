/**
 * Resumen ligero de las canciones de Santes Tiles para la web (portada, ficha del juego).
 * El archivo real con las notas (SantesTiles/data/songs.ts) pesa mucho: solo se carga dentro del juego.
 */
export interface SongPreview {
  id: string;
  title: string;
  image: string;
  difficulty: "Fàcil" | "Mitjana" | "Difícil";
  category: string;
  duration: string; // m:ss
}

export const SONG_PREVIEWS: SongPreview[] = [
  { id: "bequetero", title: "El Bequetero", image: "/games/image-songs/bequetero.webp", difficulty: "Mitjana", category: "Les Santes", duration: "1:59" },
  { id: "drac", title: "El Drac", image: "/games/image-songs/drac.webp", difficulty: "Mitjana", category: "Les Santes", duration: "2:16" },
  { id: "dragalio", title: "El Dragalio", image: "/games/image-songs/dragalio.webp", difficulty: "Fàcil", category: "Les Santes", duration: "1:51" },
  { id: "momerota", title: "La Momerota", image: "/games/image-songs/momerota.webp", difficulty: "Mitjana", category: "Les Santes", duration: "1:33" },
  { id: "momeroteta", title: "La Momeroteta", image: "/games/image-songs/momeroteta.webp", difficulty: "Difícil", category: "Les Santes", duration: "1:43" },
  { id: "aliga", title: "L'Àliga", image: "/games/image-songs/aliga.webp", difficulty: "Difícil", category: "Les Santes", duration: "2:31" },
  { id: "no_hi_ha_prou", title: "No Hi Ha Prou", image: "/games/image-songs/no-hi-ha-prou.webp", difficulty: "Mitjana", category: "Les Santes", duration: "2:54" },
  { id: "fogonades", title: "Fogonades", image: "/games/image-songs/fogonades.webp", difficulty: "Difícil", category: "Sant Jordi", duration: "4:36" },
  { id: "gener", title: "Gener", image: "/games/image-songs/gener.webp", difficulty: "Fàcil", category: "Generals", duration: "2:00" },
  { id: "amigo", title: "L'Amigó", image: "/games/image-songs/amigo.webp", difficulty: "Mitjana", category: "Generals", duration: "6:40" },
];

export const DIFFICULTY_TAG: Record<SongPreview["difficulty"], string> = {
  "Fàcil": "tag-lime",
  Mitjana: "tag-amber",
  "Difícil": "tag-pink",
};
