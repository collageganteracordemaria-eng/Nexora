import type { Power } from "./levels";

/**
 * Canciones del juego. Edita SOLO este archivo para cambiar la música.
 *  - SONGS: lista de URLs (hosting). Cada poder usa la posición que se indica en POWER_SONG.
 *  - Cada gralla/objeto tiene SU canción: no se repite ninguna entre poderes.
 *  - La canción suena mientras el poder está en uso y se detiene cuando se acaba.
 *  - Si hay varios poderes activos suena el último que activaste; al acabarse vuelve el anterior.
 *  - Si una URL no carga (404), se usa FALLBACK_SONG automáticamente.
 */
export const SONG_BASE = "https://nexoraplatform-alpha.vercel.app/games/songs/audio";

export const SONGS: string[] = [
  `${SONG_BASE}/Bequetero.mp3`, // 0  gralla de foc
  `${SONG_BASE}/Aliga.mp3`, // 1  ales d'àliga
  `${SONG_BASE}/Fogonades.mp3`, // 2  tabal
  `${SONG_BASE}/Gener.mp3`, // 3  gralla daurada
  `${SONG_BASE}/Amigo.mp3`, // 4  gralla verda
  `${SONG_BASE}/No-hi-ha-prou.mp3`, // 5  gralla lila
  `${SONG_BASE}/Matinades.mp3`, // 6  gralla vermella
];

/** Índice de SONGS que suena con cada poder (uno distinto para cada uno). */
export const POWER_SONG: Record<Power, number> = { fire: 0, wings: 1, drum: 2, gold: 3, green: 4, purple: 5, red: 6 };

/** Canción del jefe por nivel (índice 0-based del nivel). Suena mientras dura el combate. */
export const BOSS_SONGS: Record<number, string> = {
  3: `${SONG_BASE}/Drac.mp3`, // La Cova del Drac
  7: `${SONG_BASE}/Momerota.mp3`, // La Cova de la Momerota
  8: `${SONG_BASE}/Momeroteta.mp3`, // El Castell de la Momeroteta
  9: `${SONG_BASE}/Aliga.mp3`, // Cim de l'Àliga
};

export const FALLBACK_SONG = SONGS[0];
export const powerSong = (p: Power) => SONGS[POWER_SONG[p]] ?? FALLBACK_SONG;
