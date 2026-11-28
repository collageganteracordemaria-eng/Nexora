/**
 * Contenido de la página de cada juego: textos, imágenes y vídeos, por idioma.
 *
 * Para añadir un VÍDEO de verdad, rellena `sources` del vídeo con el idioma que toque:
 *   sources: { ca: { youtube: "ID_DE_YOUTUBE" }, es: { youtube: "OTRO_ID" }, en: { mp4: "/videos/mi-video-en.mp4" } }
 * Si un idioma no tiene vídeo propio se usa el catalán; si no hay ninguno se muestra "Vídeo aviat".
 * Los .mp4 propios van en public/videos/.  Para añadir una IMAGEN: una línea en `images`.
 */
export type Lang = "ca" | "es" | "en" | "fr" | "de";
export type L10n = Record<Lang, string>;

export interface VideoSource { youtube?: string; mp4?: string }
export interface GameVideo { id: string; title: L10n; poster?: string; sources: Partial<Record<Lang, VideoSource>> }
export interface GameContent {
  tagline: L10n;
  about: Record<Lang, string[]>;
  steps: Array<{ title: L10n; text: L10n }>;
  facts: Array<{ label: L10n; value: L10n }>;
  images: Array<{ src: string; alt: L10n }>;
  videos: GameVideo[];
}

const same = (v: string): L10n => ({ ca: v, es: v, en: v, fr: v, de: v });

/* --------------------------------------------------------------- etiquetas de la interfaz */
export const GAME_UI: Record<Lang, Record<string, string>> = {
  ca: { back: "Catàleg", free: "Gratis", about: "Sobre el joc", how: "Com es juga", sheet: "Fitxa", gallery: "Galeria", videos: "Vídeos", soon: "Vídeo aviat", soonText: "Estem preparant-lo.", close: "Tanca", prev: "Anterior", next: "Següent", play: "Reproduir", related: "També et pot interessar", setlist: "Llista de cançons", songs: "10 cançons per jugar", step: "Pas" },
  es: { back: "Catálogo", free: "Gratis", about: "Sobre el juego", how: "Cómo se juega", sheet: "Ficha", gallery: "Galería", videos: "Vídeos", soon: "Vídeo próximamente", soonText: "Lo estamos preparando.", close: "Cerrar", prev: "Anterior", next: "Siguiente", play: "Reproducir", related: "También te puede interesar", setlist: "Lista de canciones", songs: "10 canciones para jugar", step: "Paso" },
  en: { back: "Catalogue", free: "Free", about: "About the game", how: "How to play", sheet: "Details", gallery: "Gallery", videos: "Videos", soon: "Video coming soon", soonText: "We're working on it.", close: "Close", prev: "Previous", next: "Next", play: "Play", related: "You might also like", setlist: "Song list", songs: "10 songs to play", step: "Step" },
  fr: { back: "Catalogue", free: "Gratuit", about: "À propos du jeu", how: "Comment jouer", sheet: "Fiche", gallery: "Galerie", videos: "Vidéos", soon: "Vidéo bientôt", soonText: "Nous la préparons.", close: "Fermer", prev: "Précédent", next: "Suivant", play: "Lire", related: "Cela peut aussi vous plaire", setlist: "Liste des morceaux", songs: "10 morceaux à jouer", step: "Étape" },
  de: { back: "Katalog", free: "Kostenlos", about: "Über das Spiel", how: "So wird gespielt", sheet: "Steckbrief", gallery: "Galerie", videos: "Videos", soon: "Video folgt", soonText: "Wir arbeiten daran.", close: "Schließen", prev: "Zurück", next: "Weiter", play: "Abspielen", related: "Das könnte dir auch gefallen", setlist: "Songliste", songs: "10 Songs zum Spielen", step: "Schritt" },
};

const FACT = {
  genre: { ca: "Gènere", es: "Género", en: "Genre", fr: "Genre", de: "Genre" },
  players: { ca: "Jugadors", es: "Jugadores", en: "Players", fr: "Joueurs", de: "Spieler" },
  platform: { ca: "Plataforma", es: "Plataforma", en: "Platform", fr: "Plateforme", de: "Plattform" },
  price: { ca: "Preu", es: "Precio", en: "Price", fr: "Prix", de: "Preis" },
  controls: { ca: "Controls", es: "Controles", en: "Controls", fr: "Commandes", de: "Steuerung" },
  songs: { ca: "Cançons", es: "Canciones", en: "Songs", fr: "Morceaux", de: "Songs" },
  status: { ca: "Estat", es: "Estado", en: "Status", fr: "Statut", de: "Status" },
} satisfies Record<string, L10n>;

const BROWSER: L10n = { ca: "Navegador (ordinador i mòbil)", es: "Navegador (ordenador y móvil)", en: "Browser (computer and mobile)", fr: "Navigateur (ordinateur et mobile)", de: "Browser (Computer und Handy)" };
const FREE: L10n = { ca: "Gratuït", es: "Gratis", en: "Free", fr: "Gratuit", de: "Kostenlos" };
const ONE: L10n = { ca: "1 jugador", es: "1 jugador", en: "1 player", fr: "1 joueur", de: "1 Spieler" };
const DEV: L10n = { ca: "En desenvolupament", es: "En desarrollo", en: "In development", fr: "En développement", de: "In Entwicklung" };
const TRAILER: L10n = { ca: "Tràiler", es: "Tráiler", en: "Trailer", fr: "Bande-annonce", de: "Trailer" };
const GAMEPLAY: L10n = { ca: "Partida", es: "Partida", en: "Gameplay", fr: "Partie", de: "Gameplay" };

/* --------------------------------------------------------------------- contenido */
export const GAME_CONTENT: Record<string, GameContent> = {
  "santes-tiles": {
    tagline: {
      ca: "Un joc de ritme amb la música i les imatges de les Santes de Mataró.",
      es: "Un juego de ritmo con la música y las imágenes de les Santes de Mataró.",
      en: "A rhythm game with the music and imagery of Les Santes in Mataró.",
      fr: "Un jeu de rythme avec la musique et les images des Santes de Mataró.",
      de: "Ein Rhythmusspiel mit der Musik und den Bildern der Santes von Mataró.",
    },
    about: {
      ca: [
        "Quatre carrils, una línia d'impacte i un ritme que et resultarà familiar. Prem la tecla just quan la nota arriba a la zona d'impacte: com més precís siguis, més punts i més combo.",
        "Les cançons són de la festa de Mataró —gralles i tabals de les Santes, Generals i Sant Jordi— i cada tema té la seva imatge i tres nivells de dificultat. Si tens compte, els rècords i les estrelles es queden al teu perfil.",
      ],
      es: [
        "Cuatro carriles, una línea de impacto y un ritmo que te resultará familiar. Pulsa la tecla justo cuando la nota llega a la zona de impacto: cuanto más preciso seas, más puntos y más combo.",
        "Las canciones son de la fiesta de Mataró —gralles y tabals de las Santes, Generales y Sant Jordi— y cada tema tiene su imagen y tres niveles de dificultad. Si tienes cuenta, los récords y las estrellas se guardan en tu perfil.",
      ],
      en: [
        "Four lanes, a hit line and a rhythm that will feel familiar. Press the key just as the note reaches the hit zone: the more precise you are, the more points and the bigger your combo.",
        "The songs come from Mataró's festival — the gralles and tabals of Les Santes, General songs and Sant Jordi — and every track has its own image and three difficulty levels. With an account, your records and stars are saved to your profile.",
      ],
      fr: [
        "Quatre voies, une ligne d'impact et un rythme qui vous sera familier. Appuyez sur la touche juste quand la note atteint la zone d'impact : plus vous êtes précis, plus vous gagnez de points et de combo.",
        "Les morceaux viennent de la fête de Mataró — gralles et tabals des Santes, morceaux généraux et Sant Jordi — et chacun a son image et trois niveaux de difficulté. Avec un compte, vos records et vos étoiles sont conservés sur votre profil.",
      ],
      de: [
        "Vier Bahnen, eine Trefferlinie und ein Rhythmus, der dir vertraut vorkommen wird. Drücke die Taste genau dann, wenn die Note die Trefferzone erreicht: Je genauer du bist, desto mehr Punkte und Combo.",
        "Die Songs stammen vom Fest in Mataró — Gralles und Tabals der Santes, allgemeine Stücke und Sant Jordi — und jedes Stück hat sein eigenes Bild und drei Schwierigkeitsstufen. Mit einem Konto werden deine Rekorde und Sterne in deinem Profil gespeichert.",
      ],
    },
    steps: [
      {
        title: { ca: "Tria una cançó", es: "Elige una canción", en: "Pick a song", fr: "Choisissez un morceau", de: "Wähle einen Song" },
        text: { ca: "Escull una de les 10 cançons i la dificultat que vulguis.", es: "Elige una de las 10 canciones y la dificultad que quieras.", en: "Choose one of the 10 songs and the difficulty you want.", fr: "Choisissez l'un des 10 morceaux et la difficulté voulue.", de: "Wähle einen der 10 Songs und die gewünschte Schwierigkeit." },
      },
      {
        title: { ca: "Prem al ritme", es: "Pulsa al ritmo", en: "Hit on the beat", fr: "Appuyez en rythme", de: "Triff den Takt" },
        text: { ca: "Quan la nota toca la línia, prem la tecla del seu carril (o toca el carril a la pantalla).", es: "Cuando la nota toca la línea, pulsa la tecla de su carril (o toca el carril en la pantalla).", en: "When the note touches the line, press the key for its lane (or tap the lane on screen).", fr: "Quand la note touche la ligne, appuyez sur la touche de sa voie (ou touchez la voie à l'écran).", de: "Wenn die Note die Linie berührt, drücke die Taste ihrer Bahn (oder tippe die Bahn auf dem Bildschirm)." },
      },
      {
        title: { ca: "Aguanta les notes llargues", es: "Mantén las notas largas", en: "Hold the long notes", fr: "Maintenez les notes longues", de: "Halte die langen Noten" },
        text: { ca: "Les notes llargues s'han de mantenir premudes fins al final.", es: "Las notas largas hay que mantenerlas pulsadas hasta el final.", en: "Long notes must be held down until the end.", fr: "Les notes longues doivent rester enfoncées jusqu'à la fin.", de: "Lange Noten müssen bis zum Ende gedrückt gehalten werden." },
      },
      {
        title: { ca: "Encadena combos", es: "Encadena combos", en: "Chain combos", fr: "Enchaînez les combos", de: "Baue Combos auf" },
        text: { ca: "Cada encert seguit multiplica la puntuació. Si falles massa, perds les vides.", es: "Cada acierto seguido multiplica la puntuación. Si fallas demasiado, pierdes las vidas.", en: "Every hit in a row multiplies your score. Miss too many and you lose your lives.", fr: "Chaque réussite d'affilée multiplie le score. Si vous ratez trop, vous perdez vos vies.", de: "Jeder Treffer in Folge vervielfacht die Punktzahl. Wer zu oft daneben liegt, verliert seine Leben." },
      },
    ],
    facts: [
      { label: FACT.genre, value: { ca: "Ritme · Arcade", es: "Ritmo · Arcade", en: "Rhythm · Arcade", fr: "Rythme · Arcade", de: "Rhythmus · Arcade" } },
      { label: FACT.players, value: ONE },
      { label: FACT.songs, value: same("10") },
      { label: FACT.platform, value: BROWSER },
      { label: FACT.controls, value: { ca: "Teclat o pantalla tàctil", es: "Teclado o pantalla táctil", en: "Keyboard or touchscreen", fr: "Clavier ou écran tactile", de: "Tastatur oder Touchscreen" } },
      { label: FACT.price, value: FREE },
    ],
    images: [
      { src: "/games/covers/santes-tiles.png", alt: same("Santes Tiles") },
      { src: "/games/image-songs/galeria1.png", alt: same("El Drac") },
      { src: "/games/image-songs/galeria2.png", alt: same("La Momerota") },
      { src: "/games/image-songs/galeria3.png", alt: same("L'Àliga") },
      { src: "/games/image-songs/galeria4.png", alt: same("Fogonades") },
    ],
    videos: [
      { id: "demo", title: { ca: "Demo jugable", es: "Demo jugable", en: "Playable demo", fr: "Démo jouable", de: "Spielbare Demo" }, poster: "/games/covers/santes-tiles.webp", sources: { ca: { mp4: "/videos/santes-tiles-demo.mp4" } } },
      { id: "trailer", title: TRAILER, poster: "/games/image-songs/drac.webp", sources: {} },
    ],
  },

  "gegants-runner": {
    tagline: {
      ca: "Corre pels carrers de Mataró amb un gegant, una geganta, el drac o l'àliga.",
      es: "Corre por las calles de Mataró con un gigante, una giganta, el dragón o el águila.",
      en: "Run through the streets of Mataró as a giant, the dragon or the eagle.",
      fr: "Courez dans les rues de Mataró en géant, en géante, en dragon ou en aigle.",
      de: "Renne durch die Straßen von Mataró als Riese, Riesin, Drache oder Adler.",
    },
    about: {
      ca: ["Un runner d'arcade ambientat a la festa: salta barreres, llisca sota les pancartes, esquiva les carrosses i recull caramels mentre la ciutat passa corrent.", "Pots jugar amb qualsevol dels personatges de les Santes. Ara mateix s'està desenvolupant; aviat el podràs provar aquí."],
      es: ["Un runner de arcade ambientado en la fiesta: salta barreras, desliza bajo las pancartas, esquiva las carrozas y recoge caramelos mientras la ciudad pasa corriendo.", "Puedes jugar con cualquiera de los personajes de las Santes. Ahora mismo está en desarrollo; pronto podrás probarlo aquí."],
      en: ["An arcade runner set during the festival: jump over barriers, slide under banners, dodge the floats and collect sweets as the city rushes by.", "You can play as any of the Santes characters. It is in development right now; you'll be able to try it here soon."],
      fr: ["Un jeu de course arcade au cœur de la fête : sautez les barrières, glissez sous les banderoles, esquivez les chars et ramassez des bonbons pendant que la ville défile.", "Vous pourrez jouer avec n'importe quel personnage des Santes. Il est en cours de développement ; vous pourrez bientôt l'essayer ici."],
      de: ["Ein Arcade-Runner mitten im Fest: Springe über Absperrungen, rutsche unter Bannern durch, weiche den Festwagen aus und sammle Süßigkeiten, während die Stadt vorbeirauscht.", "Du kannst mit jeder Figur der Santes spielen. Das Spiel ist gerade in Entwicklung; bald kannst du es hier ausprobieren."],
    },
    steps: [
      { title: { ca: "Tria el personatge", es: "Elige el personaje", en: "Pick your character", fr: "Choisissez le personnage", de: "Wähle die Figur" }, text: { ca: "Gegant, geganta, drac, momerota o àliga.", es: "Gigante, giganta, dragón, momerota o águila.", en: "Giant, giantess, dragon, momerota or eagle.", fr: "Géant, géante, dragon, momerota ou aigle.", de: "Riese, Riesin, Drache, Momerota oder Adler." } },
      { title: { ca: "Salta i llisca", es: "Salta y desliza", en: "Jump and slide", fr: "Sautez et glissez", de: "Springen und rutschen" }, text: { ca: "Supera barreres i pancartes sense aturar-te.", es: "Supera barreras y pancartas sin pararte.", en: "Clear barriers and banners without stopping.", fr: "Franchissez barrières et banderoles sans vous arrêter.", de: "Überwinde Absperrungen und Banner, ohne anzuhalten." } },
      { title: { ca: "Esquiva", es: "Esquiva", en: "Dodge", fr: "Esquivez", de: "Ausweichen" }, text: { ca: "Les carrosses no perdonen.", es: "Las carrozas no perdonan.", en: "The floats show no mercy.", fr: "Les chars ne pardonnent pas.", de: "Die Festwagen kennen keine Gnade." } },
      { title: { ca: "Recull caramels", es: "Recoge caramelos", en: "Collect sweets", fr: "Ramassez des bonbons", de: "Sammle Süßigkeiten" }, text: { ca: "Cada caramel suma a la teva puntuació.", es: "Cada caramelo suma a tu puntuación.", en: "Every sweet adds to your score.", fr: "Chaque bonbon augmente votre score.", de: "Jede Süßigkeit erhöht deine Punktzahl." } },
    ],
    facts: [
      { label: FACT.genre, value: { ca: "Arcade · Runner", es: "Arcade · Runner", en: "Arcade · Runner", fr: "Arcade · Runner", de: "Arcade · Runner" } },
      { label: FACT.players, value: ONE },
      { label: FACT.platform, value: BROWSER },
      { label: FACT.price, value: FREE },
      { label: FACT.status, value: DEV },
    ],
    images: [{ src: "/games/covers/gegants-runner.webp", alt: same("Gegants Runner") }],
    videos: [{ id: "trailer", title: TRAILER, poster: "/games/covers/gegants-runner.webp", sources: {} }],
  },

  "gegants-bros": {
    tagline: {
      ca: "Plataformes de tota la vida amb els gegants de Mataró.",
      es: "Plataformas de toda la vida con los gigantes de Mataró.",
      en: "Classic platforming with the giants of Mataró.",
      fr: "Du jeu de plateformes à l'ancienne avec les géants de Mataró.",
      de: "Klassisches Jump-and-Run mit den Riesen von Mataró.",
    },
    about: {
      ca: ["Salta pels carrers, trepitja capgrossos i diables, pica els blocs «?» i arriba a la basílica. Un clàssic de plataformes amb la imatgeria de la festa.", "Juga amb el gegant, la geganta, el drac, la momerota o l'àliga que hagis muntat al perfil. Ara mateix s'està desenvolupant."],
      es: ["Salta por las calles, pisa capgrossos y diablos, golpea los bloques «?» y llega a la basílica. Un clásico de plataformas con la imaginería de la fiesta.", "Juega con el gigante, la giganta, el dragón, la momerota o el águila que hayas montado en tu perfil. Ahora mismo está en desarrollo."],
      en: ["Jump through the streets, stomp capgrossos and devils, hit the “?” blocks and reach the basilica. A platforming classic with the imagery of the festival.", "Play as the giant, giantess, dragon, momerota or eagle you built on your profile. It is in development right now."],
      fr: ["Sautez dans les rues, écrasez capgrossos et diables, frappez les blocs « ? » et atteignez la basilique. Un classique de plateformes avec l'imagerie de la fête.", "Jouez avec le géant, la géante, le dragon, la momerota ou l'aigle que vous avez créé sur votre profil. Il est en cours de développement."],
      de: ["Springe durch die Straßen, tritt auf Capgrossos und Teufel, schlage die „?“-Blöcke und erreiche die Basilika. Ein Plattform-Klassiker mit der Bilderwelt des Festes.", "Spiele mit dem Riesen, der Riesin, dem Drachen, der Momerota oder dem Adler, den du in deinem Profil gebaut hast. Das Spiel ist gerade in Entwicklung."],
    },
    steps: [
      { title: { ca: "Salta pels carrers", es: "Salta por las calles", en: "Jump through the streets", fr: "Sautez dans les rues", de: "Spring durch die Straßen" }, text: { ca: "Esquiva obstacles i trepitja els enemics.", es: "Esquiva obstáculos y pisa a los enemigos.", en: "Avoid obstacles and stomp enemies.", fr: "Évitez les obstacles et écrasez les ennemis.", de: "Weiche Hindernissen aus und tritt auf Gegner." } },
      { title: { ca: "Pica els blocs «?»", es: "Golpea los bloques «?»", en: "Hit the “?” blocks", fr: "Frappez les blocs « ? »", de: "Schlage die „?“-Blöcke" }, text: { ca: "Hi trobaràs sorpreses.", es: "Encontrarás sorpresas.", en: "You'll find surprises inside.", fr: "Vous y trouverez des surprises.", de: "Darin warten Überraschungen." } },
      { title: { ca: "Arriba a la basílica", es: "Llega a la basílica", en: "Reach the basilica", fr: "Atteignez la basilique", de: "Erreiche die Basilika" }, text: { ca: "Aquesta és la meta de cada nivell.", es: "Esa es la meta de cada nivel.", en: "That's the goal of every level.", fr: "C'est le but de chaque niveau.", de: "Das ist das Ziel jedes Levels." } },
    ],
    facts: [
      { label: FACT.genre, value: { ca: "Plataformes · Clàssic", es: "Plataformas · Clásico", en: "Platformer · Classic", fr: "Plateformes · Classique", de: "Jump-and-Run · Klassiker" } },
      { label: FACT.players, value: ONE },
      { label: FACT.platform, value: BROWSER },
      { label: FACT.price, value: FREE },
      { label: FACT.status, value: DEV },
    ],
    images: [{ src: "/games/covers/gegants-bros.webp", alt: same("Gegants Bros") }],
    videos: [{ id: "trailer", title: TRAILER, poster: "/games/covers/gegants-bros.webp", sources: {} }],
  },
};

/** Contenido genérico para juegos que aún no tienen ficha propia. */
export const FALLBACK_CONTENT: GameContent = {
  tagline: { ca: "Un nou joc de NEXORA.", es: "Un nuevo juego de NEXORA.", en: "A new NEXORA game.", fr: "Un nouveau jeu NEXORA.", de: "Ein neues NEXORA-Spiel." },
  about: { ca: ["Estem preparant alguna cosa nova."], es: ["Estamos preparando algo nuevo."], en: ["We're preparing something new."], fr: ["Nous préparons quelque chose de nouveau."], de: ["Wir bereiten etwas Neues vor."] },
  steps: [],
  facts: [{ label: FACT.platform, value: BROWSER }, { label: FACT.price, value: FREE }],
  images: [],
  videos: [],
};

export { GAMEPLAY };
