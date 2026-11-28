export interface SantesSong {
  id: string;
  title: string;
  artist: string;
  audioSrc?: string;
  audioSrcEx?: string; // dedicated 2x mix
  audioSrcX3?: string;
  audioSrcX4?: string;
  audioSrcX5?: string;
  videoSrc?: string;
  bgColor: string;
  bgGradient: string;
  bgImage: string;
  duration: number;
  dificultad: string;
  categoria: string;
  vidas: number;
  notesEasy: [number, number, number?][];
  notesHard: [number, number, number?][];
  notesBySpeed?: Record<string, { easy: [number, number, number?][]; hard: [number, number, number?][]; duration: number }>;
  locked?: boolean;
}