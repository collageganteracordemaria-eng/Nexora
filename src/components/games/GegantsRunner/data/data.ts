export type GigantId = "gegant" | "geganta" | "drac" | "aliga";
export type Dificultat = "Fàcil" | "Mitjana" | "Difícil";

export interface GigantDef {
  id: GigantId;
  nom: string;
  descripcio: string;
  color: string; // cos (hex de 6 dígits)
  color2: string; // detalls (hex de 6 dígits)
  vidas: number;
  velocitat: number; // multiplicador de velocitat
  agilitat: number; // rapidesa en canviar de carril
  multiplicador: number; // multiplicador de punts per distància
}

export interface RecorregutDef {
  id: string;
  nom: string;
  descripcio: string;
  dificultat: Dificultat;
  cel1: string;
  cel2: string;
  terra: string;
  carretera: string;
  edificis: string[];
  mar: boolean;
  nit: boolean;
  velocitatBase: number;
  velocitatMax: number;
  acceleracio: number; // unitats/s per cada segon de partida
  densitat: number; // més alt = obstacles més seguits
}

export const GIGANTS: GigantDef[] = [
  {
    id: "gegant",
    nom: "El Gegant",
    descripcio: "Resistent: aguanta més cops, però és una mica més lent.",
    color: "#c0392b",
    color2: "#f1c40f",
    vidas: 4,
    velocitat: 0.95,
    agilitat: 1,
    multiplicador: 1,
  },
  {
    id: "geganta",
    nom: "La Geganta",
    descripcio: "Àgil: canvia de carril molt ràpid.",
    color: "#8e44ad",
    color2: "#f5b7b1",
    vidas: 3,
    velocitat: 1,
    agilitat: 1.5,
    multiplicador: 1.1,
  },
  {
    id: "drac",
    nom: "El Drac",
    descripcio: "Foc: corre més i puntua més, amb 3 vides.",
    color: "#27ae60",
    color2: "#e67e22",
    vidas: 3,
    velocitat: 1.05,
    agilitat: 1.1,
    multiplicador: 1.3,
  },
  {
    id: "aliga",
    nom: "L'Àliga",
    descripcio: "Veloç: el màxim de punts, però només 2 vides.",
    color: "#6e4b2a",
    color2: "#f1c40f",
    vidas: 2,
    velocitat: 1.15,
    agilitat: 1.2,
    multiplicador: 1.6,
  },
];

export const RECORREGUTS: RecorregutDef[] = [
  {
    id: "riera",
    nom: "La Riera",
    descripcio: "Capvespre pel centre de Mataró. Ideal per començar.",
    dificultat: "Fàcil",
    cel1: "#f39c6b",
    cel2: "#ffe6b0",
    terra: "#8a8a7a",
    carretera: "#5d5d66",
    edificis: ["#d9a066", "#c98a5a", "#e0b78a", "#b97a50"],
    mar: false,
    nit: false,
    velocitatBase: 14,
    velocitatMax: 26,
    acceleracio: 0.25,
    densitat: 0.85,
  },
  {
    id: "passeig",
    nom: "Passeig Marítim",
    descripcio: "Mig dia davant del mar. Més ritme i més obstacles.",
    dificultat: "Mitjana",
    cel1: "#5dade2",
    cel2: "#d6eaf8",
    terra: "#e8d9a8",
    carretera: "#4a4f5a",
    edificis: ["#f5f5f0", "#f9e79f", "#aed6f1", "#f5cba7"],
    mar: true,
    nit: false,
    velocitatBase: 16,
    velocitatMax: 30,
    acceleracio: 0.35,
    densitat: 1,
  },
  {
    id: "nit-santes",
    nom: "Nit de Les Santes",
    descripcio: "La nit gran de festa major. Ràpid i sense pausa.",
    dificultat: "Difícil",
    cel1: "#1a0a2e",
    cel2: "#6c3483",
    terra: "#2c2540",
    carretera: "#2b2b3a",
    edificis: ["#4a3b6b", "#5b2c6f", "#34495e", "#6c3483"],
    mar: false,
    nit: true,
    velocitatBase: 18,
    velocitatMax: 34,
    acceleracio: 0.45,
    densitat: 1.2,
  },
];

export const CONFIG = {
  horitzo: 0.36, // posició de l'horitzó (fracció de l'alçada)
  terra: 0.86, // posició dels peus del jugador (fracció de l'alçada)
  focal: 14,
  profunditat: 72, // distància a la qual apareixen els objectes
  espaiCarril: 0.2, // amplada d'un carril (fracció de l'amplada) a escala 1
  unitat: 0.17, // alçada d'una unitat (fracció de l'alçada)
  salt: 12.5,
  gravetat: 38,
  caiguda: 26,
  duradaSlide: 0.7,
  alturaJugador: 1.6,
  vidaInvulnerable: 1.4,
} as const;