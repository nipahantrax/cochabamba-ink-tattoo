/**
 * Studio Data Layer — Cochabamba Ink Tattoo Studio.
 *
 * Aggregates studio metadata, verified artist roster, WebP portfolio catalogs,
 * Elvis Sossa's career chronology, international awards, World Tattoo Events
 * interview highlights, and the 45-page official trajectory dossier.
 */
import type {
  DossierPage,
  InterviewQA,
  InterviewTopic,
  RecognitionCategory,
  RecognitionItem,
  ResidentArtistProfile,
  StudioArtist,
  TattooStyle,
  TattooWork,
  TimelineMilestone,
} from "@/types/studio";
export type {
  DossierPage,
  InterviewQA,
  InterviewTopic,
  RecognitionCategory,
  RecognitionItem,
  ResidentArtistProfile,
  StudioArtist,
  TattooStyle,
  TattooWork,
  TimelineMilestone,
};

import cochabambaInkBanner from "@/assets/cochabamba-ink-banner.jpg";
import cochabambaInkLogo from "@/assets/cochabamba-ink-logo.png";
import elvisAvatar from "@/assets/elvis-avatar.webp";
import elvisSossaLogo from "@/assets/elvis-sossa-logo.jpg";
import elvisHeroCutout from "@/assets/elvis-hero-cutout.webp";
import artistManalii from "@/assets/artists/manalii.webp";
import artistManaliiCutout from "@/assets/artists/manalii-cutout.webp";
import artistPaul from "@/assets/artists/paul.webp";
import artistPaulCutout from "@/assets/artists/paul-cutout.webp";
import artistClaudio from "@/assets/artists/claudio.webp";
import artistClaudioCutout from "@/assets/artists/claudio-cutout.webp";
import artistIveth from "@/assets/artists/iveth.webp";
import artistIvethCutout from "@/assets/artists/iveth-cutout.webp";
import artistKevin from "@/assets/artists/kevin.webp";
import artistKevinCutout from "@/assets/artists/kevin-cutout.webp";
import elvisReal1 from "@/assets/works/elvis-real-1.webp";
import elvisReal2 from "@/assets/works/elvis-real-2.webp";
import elvisReal3 from "@/assets/works/elvis-real-3.webp";
import elvisReal4 from "@/assets/works/elvis-real-4.webp";
import elvisReal5 from "@/assets/works/elvis-real-5.webp";
import elvisReal6 from "@/assets/works/elvis-real-6.webp";
import elvisReal7 from "@/assets/works/elvis-real-7.webp";
import elvisReal8 from "@/assets/works/elvis-real-8.webp";
import elvisReal9 from "@/assets/works/elvis-real-9.webp";
import elvisReal10 from "@/assets/works/elvis-real-10.webp";
import elvisReal11 from "@/assets/works/elvis-real-11.webp";
import elvisReal12 from "@/assets/works/elvis-real-12.webp";
import elvisReal13 from "@/assets/works/elvis-real-13.webp";
import elvisReal14 from "@/assets/works/elvis-real-14.webp";
import elvisReal15 from "@/assets/works/elvis-real-15.webp";
import manaliiWork1 from "@/assets/works/manalii-1.webp";
import manaliiWork2 from "@/assets/works/manalii-2.webp";
import manaliiWork3 from "@/assets/works/manalii-3.webp";
import manaliiWork4 from "@/assets/works/manalii-4.webp";
import manaliiWork5 from "@/assets/works/manalii-5.webp";
import manaliiWork6 from "@/assets/works/manalii-6.webp";
import manaliiWork7 from "@/assets/works/manalii-7.webp";
import manaliiWork8 from "@/assets/works/manalii-8.webp";
import manaliiWork9 from "@/assets/works/manalii-9.webp";
import paulWork1 from "@/assets/works/paul-1.webp";
import paulWork2 from "@/assets/works/paul-2.webp";
import paulWork3 from "@/assets/works/paul-3.webp";
import paulWork4 from "@/assets/works/paul-4.webp";
import paulWork5 from "@/assets/works/paul-5.webp";
import paulWork6 from "@/assets/works/paul-6.webp";
import paulWork7 from "@/assets/works/paul-7.webp";
import paulWork8 from "@/assets/works/paul-8.webp";
import paulCoverup from "@/assets/works/paul-coverup.webp";
import claudioWork1 from "@/assets/works/claudio-1.webp";
import claudioWork2 from "@/assets/works/claudio-2.webp";
import claudioWork3 from "@/assets/works/claudio-3.webp";
import claudioWork4 from "@/assets/works/claudio-4.webp";
import ivethWork1 from "@/assets/works/iveth-real-1.webp";
import ivethWork2 from "@/assets/works/iveth-real-2.webp";
import ivethWork3 from "@/assets/works/iveth-real-3.webp";
import ivethWork4 from "@/assets/works/iveth-real-4.webp";
import ivethWork5 from "@/assets/works/iveth-real-5.webp";
import ivethWork6 from "@/assets/works/iveth-real-6.webp";
import kevinWork1 from "@/assets/works/kevin-1.webp";
import kevinWork2 from "@/assets/works/kevin-2.webp";
import kevinWork3 from "@/assets/works/kevin-3.webp";
import kevinWork4 from "@/assets/works/kevin-4.webp";
import kevinWork5 from "@/assets/works/kevin-5.webp";
import kevinWork6 from "@/assets/works/kevin-6.webp";
import kevinWork7 from "@/assets/works/kevin-7.webp";
import kevinWork8 from "@/assets/works/kevin-8.webp";
import kevinWork9 from "@/assets/works/kevin-9.webp";
import kevinWork10 from "@/assets/works/kevin-10.webp";
import kevinWork11 from "@/assets/works/kevin-11.webp";

export const STUDIO_INFO = {
  name: "Cochabamba Ink Tattoo Studio",
  shortName: "Cochabamba Ink",
  leadArtist: "Elvis Sossa",
  fullName: "Jhon Elvis Sossa Ovando",
  role: "Master Tattoo Artist & Fundador",
  address: "Calle Baptista #S0111, Cochabamba, Bolivia",
  whatsappDisplay: "+591 65635872",
  whatsappNumber: "59165635872",
  email: "johnelvistattoo@hotmail.com",
  instagramUrl: "https://www.instagram.com/elvissossa/",
  instagramHandle: "@elvissossa",
  tiktokUrl: "https://www.tiktok.com/@elvissossa",
  tiktokHandle: "@elvissossa",
  facebookUrl: "https://www.facebook.com/elvis.sossa",
  facebookLabel: "Elvis Sossa Tattoo Art",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Calle+Baptista+S0111+Cochabamba+Bolivia",
  experienceYears: "16+",
  conventionsCount: "44+",
} as const;

export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const HERO_SUBJECT_URL = elvisHeroCutout;
export const ELVIS_AVATAR_URL = elvisAvatar;
export const STUDIO_LOGO_URL = cochabambaInkLogo;
export const ELVIS_PERSONAL_LOGO_URL = elvisSossaLogo;
export const STUDIO_BANNER_URL = cochabambaInkBanner;

export const STUDIO_WORKS: TattooWork[] = [
  { id: "elvis-15", title: "Manga Zeus & Medusa · Fuego Carmesí", style: "Realismo", imageUrl: elvisReal15 },
  { id: "elvis-14", title: "Ragnar Lothbrok · Realismo Color", style: "Realismo", imageUrl: elvisReal14 },
  { id: "elvis-1", title: "Ave Estilo Libre · 2do Lugar Bolivia 2022", style: "Neo Tradicional", imageUrl: elvisReal1 },
  { id: "elvis-5", title: "Michael Jordan #23 · Retrato Full Color", style: "Realismo", imageUrl: elvisReal5 },
  { id: "elvis-7", title: "Cleopatra & Pirámides Full Color", style: "Neo Tradicional", imageUrl: elvisReal7 },
  { id: "elvis-9", title: "Cristo & Calvario Black & Grey", style: "Realismo", imageUrl: elvisReal9 },
  { id: "elvis-3", title: "León Coronado Estilo Libre Color", style: "Neo Tradicional", imageUrl: elvisReal3 },
  { id: "elvis-12", title: "Believe in Yourself · New School Color", style: "New School", imageUrl: elvisReal12 },
  { id: "elvis-4", title: "Gohan Niño · New School / Anime Color", style: "New School", imageUrl: elvisReal4 },
  { id: "elvis-6", title: "Rostro Biomecánico Oscuro Black & Grey", style: "Blackwork", imageUrl: elvisReal6 },
  { id: "elvis-2", title: "Orquídeas Realismo Full Color", style: "Realismo", imageUrl: elvisReal2 },
  { id: "elvis-8", title: "Retrato de Autor Realismo Color", style: "Realismo", imageUrl: elvisReal8 },
  { id: "elvis-11", title: "Carlos Gardel · Retrato Neo Tradicional", style: "Neo Tradicional", imageUrl: elvisReal11 },
  { id: "elvis-10", title: "Retrato Mascota Neo Tradicional", style: "Neo Tradicional", imageUrl: elvisReal10 },
  { id: "elvis-13", title: "Mascota Acuarela & Realismo Color", style: "Realismo", imageUrl: elvisReal13 },
  { id: "manalii-1", title: "Cruz Cybersigilism Rojo & Negro", style: "Blackwork", imageUrl: manaliiWork1 },
  { id: "manalii-2", title: "Lettering Gótico Rojo", style: "Blackwork", imageUrl: manaliiWork2 },
  { id: "manalii-3", title: "Memento Mori, Ojo & Ícaro", style: "Fine Line", imageUrl: manaliiWork3 },
  { id: "manalii-4", title: "Sukuna Anime Color & Sombras", style: "New School", imageUrl: manaliiWork4 },
  { id: "manalii-5", title: "Duende Mágico a Color", style: "Realismo", imageUrl: manaliiWork5 },
  { id: "manalii-6", title: "Rama de Sakura Delicada", style: "Fine Line", imageUrl: manaliiWork6 },
  { id: "manalii-7", title: "Espectro & Sombras Blackwork", style: "Blackwork", imageUrl: manaliiWork7 },
  { id: "manalii-8", title: "Parca & Guadaña · Reel Blackwork", style: "Blackwork", imageUrl: manaliiWork8, videoUrl: "/videos/manalii-reel-1.mp4" },
  { id: "manalii-9", title: "Ankh Alado Dotwork · Reel", style: "Blackwork", imageUrl: manaliiWork9, videoUrl: "/videos/manalii-reel-2.mp4" },
  { id: "paul-reel", title: "Reel en Movimiento · Black & Grey Fusión", style: "Realismo", imageUrl: paulWork1, videoUrl: "/videos/paul-reel.mp4" },
  { id: "paul-coverup", title: "Cover-Up Samurái & Dragón (Antes y Después)", style: "Japonés", imageUrl: paulCoverup },
  { id: "paul-1", title: "Heartagram & Ojo Biomecánico", style: "Realismo", imageUrl: paulWork1 },
  { id: "paul-2", title: "Fusión Biomecánica Black & Grey", style: "Realismo", imageUrl: paulWork2 },
  { id: "paul-3", title: "Ojos Hiperrealistas Biomecánicos", style: "Realismo", imageUrl: paulWork3 },
  { id: "paul-4", title: "Muerte Coronada 777 Black & Grey", style: "Blackwork", imageUrl: paulWork4 },
  { id: "paul-5", title: "Samurái & Dragón Black & Grey", style: "Japonés", imageUrl: paulWork5 },
  { id: "paul-6", title: "Cáliz & Serpientes con Rubíes", style: "Neo Tradicional", imageUrl: paulWork6 },
  { id: "paul-7", title: "Rosas & Pluma Black & Grey", style: "Realismo", imageUrl: paulWork7 },
  { id: "paul-8", title: "León Acuarela & Fusión Color", style: "Realismo", imageUrl: paulWork8 },
  { id: "claudio-1", title: "Zeus Escultura & Rayos Carmesí", style: "Realismo", imageUrl: claudioWork1 },
  { id: "claudio-2", title: "Medusa Mitología Griega", style: "Realismo", imageUrl: claudioWork2 },
  { id: "claudio-3", title: "Atenea Clásica & Geometría", style: "Blackwork", imageUrl: claudioWork3 },
  { id: "claudio-4", title: "Poseidón & Tridente Fusión", style: "Realismo", imageUrl: claudioWork4 },
  { id: "iveth-1", title: "Helix Minimalista en Oro & Lóbulo", style: "Piercing", imageUrl: ivethWork1 },
  { id: "iveth-2", title: "Nostril Sutil con Cristal de Precisión", style: "Piercing", imageUrl: ivethWork2 },
  { id: "iveth-3", title: "Ear Curado · Trébol & Doble Helix", style: "Piercing", imageUrl: ivethWork3 },
  { id: "iveth-4", title: "Piercing Nostril Femenino Titanio", style: "Piercing", imageUrl: ivethWork4 },
  { id: "iveth-5", title: "Conch Anatómico & Corazón Cristal", style: "Piercing", imageUrl: ivethWork5 },
  { id: "iveth-6", title: "Helix, Tragus & Aro Dorado Curado", style: "Piercing", imageUrl: ivethWork6 },
  { id: "kevin-1", title: "Cráneo & Mandala Ornamental Blackwork", style: "Blackwork", imageUrl: kevinWork1 },
  { id: "kevin-2", title: "Ave Fénix Blackwork en Brazo", style: "Blackwork", imageUrl: kevinWork2 },
  { id: "kevin-3", title: "Demonio Esqueleto Alado Blackwork", style: "Blackwork", imageUrl: kevinWork3 },
  { id: "kevin-4", title: "Pez Escalar Ornamental Blackwork", style: "Blackwork", imageUrl: kevinWork4 },
  { id: "kevin-5", title: "Ojo & Rayos Fine Line", style: "Fine Line", imageUrl: kevinWork5 },
  { id: "kevin-6", title: "Retrato «Lula» Fine Line & Puntillismo", style: "Fine Line", imageUrl: kevinWork6 },
  { id: "kevin-7", title: "Haku Dragón & Cerezos Color", style: "Japonés", imageUrl: kevinWork7 },
  { id: "kevin-8", title: "Lirio Araña Rojo & Kanji 17:17", style: "Japonés", imageUrl: kevinWork8 },
  { id: "kevin-9", title: "Girasol & Lirio en Banda Negra", style: "Neo Tradicional", imageUrl: kevinWork9 },
  { id: "kevin-10", title: "Abejorro & Flores Color", style: "Neo Tradicional", imageUrl: kevinWork10 },
  { id: "kevin-11", title: "Patita de Gato, Cascabel & Sakura", style: "New School", imageUrl: kevinWork11 },
];

export const ELVIS_CHRONOLOGY: TimelineMilestone[] = [
  {
    period: "2004 – 2008",
    title: "Vocación Artística & Primeros Trazos",
    place: "Oruro & Cochabamba, Bolivia",
    badge: "Artista Innato",
    summary:
      "Artista innato desde temprana edad en Huanuni (Oruro) y Cochabamba, desarrollando el dibujo, la anatomía y el sombreado antes de dar el salto profesional al tatuaje.",
    highlights: [
      "Dominio natural de anatomía, teoría del color y composición.",
      "Sensibilidad plástica aplicada al tatuaje de alto nivel.",
    ],
  },
  {
    period: "06/2009 – 02/2010",
    title: "Associate Tattoo Artist — Canerbero Tattoo Studio",
    place: "Buenos Aires, Argentina",
    badge: "Inicio Internacional",
    summary:
      "Primera etapa profesional en Buenos Aires junto a Guillermo Caldentey (Canserbero Tattoo Supply), Horacio Gonzales y Cristian Fernández, dominando tanto el arte como la mecánica y mantenimiento de máquinas.",
    highlights: [
      "Aprendizaje técnico en mecánica de máquinas de bobina y calibración profesional.",
      "Inspirado tras una convención en Buenos Aires a dedicar su vida al tatuaje.",
    ],
  },
  {
    period: "04/2010 – 10/2013",
    title: "Senior Tattoo Artist & Fundador — Ritual Eterno",
    place: "Cochabamba, Bolivia",
    badge: "Primer Estudio",
    summary:
      "Regreso a Cochabamba para fundar y dirigir su primer estudio propio, consolidando una base fiel de clientes y presencia en convenciones.",
    highlights: [
      "Dirección artística integral y protocolos estrictos de esterilización.",
      "Participación activa en exposiciones y eventos del circuito nacional.",
    ],
  },
  {
    period: "07/2014 – 08/2017",
    title: "Senior Tattoo Artist & Fundador — Family Tattoo",
    place: "Cochabamba, Bolivia",
    badge: "Consagración Regional",
    summary:
      "Etapa de expansión competitiva internacional con trofeos en Perú y Argentina (Tucumán, Jujuy, Patagonia) y formación de nuevos tatuadores.",
    highlights: [
      "Triple corona en Tucumán Tattoo Festival 2015 (New School, Best of Day, Best of Event).",
      "Mentoría a artistas jóvenes y talleres especializados en Argentina y Bolivia.",
    ],
  },
  {
    period: "2016 – 2023",
    title: "Director & Organizador — Cochabamba Tattoo Fest",
    place: "Cochabamba, Bolivia",
    badge: "5 Ediciones + Panamericano",
    summary:
      "Creador de la convención insignia en el corazón de Sudamérica, reuniendo a más de 100 artistas nacionales e internacionales e invitados Récord Guinness.",
    highlights: [
      "Sede de la 5.ª edición del Panamericano de Tatuajes (2019) co-organizado junto a Robbie Ice con 8 países en competencia.",
      "Invitados internacionales como Víctor & Gaby Peralta, Emilio González, Melissa Ferraz y Diabao Praddo.",
    ],
  },
  {
    period: "08/2017 – Presente",
    title: "Master Tattoo Artist & Owner — Cochabamba Ink Tattoo Studio",
    place: "Calle Baptista #S0111 · Cochabamba, Bolivia",
    badge: "Estudio Insignia",
    summary:
      "Estudio multidisciplinario de élite liderado por Elvis Sossa junto a artistas residentes, con más de 44 convenciones y jurado internacional hasta 2024.",
    highlights: [
      "Maestría en Realismo, Neotradicional, New School, Japonés, Black & Grey, Acuarela y Free Hand.",
      "Jurado oficial en Chile (Expo Piel), Argentina (Jujuy) y Bolivia (La Paz, Sucre 2024).",
    ],
  },
];

export const ELVIS_RECOGNITIONS: RecognitionItem[] = [
  {
    year: "2024",
    category: "Jurado",
    title: "Jurado Oficial Internacional",
    event: "Sucre Tattoo Convention",
    location: "Sucre, Bolivia",
    detail: "Evaluación de 15+ categorías junto a Slacov Rocha, Pablo Rojas, Giovani Gaite e Ismael Óscar Pérez.",
  },
  {
    year: "2023",
    category: "Organizador",
    title: "Organizador — 5.º Cochabamba Tattoo Fest",
    event: "Recinto Ferial Alalay (Fexpo)",
    location: "Cochabamba, Bolivia",
    detail: "+100 artistas nacionales e internacionales; invitados de Argentina, Brasil, México y Colombia.",
  },
  {
    year: "2022",
    category: "Premios",
    title: "2.º Lugar — Categoría Free",
    event: "Art Tattoo Bolivia Convention",
    location: "La Paz, Bolivia",
    detail: "Trofeo otorgado por Gunn-Art en la convención más alta del mundo.",
  },
  {
    year: "2019",
    category: "Organizador",
    title: "4.º Cochabamba Tattoo Fest & 5.º Panamericano",
    event: "Salón Dolphin · Panamericano de Tatuajes",
    location: "Cochabamba, Bolivia",
    detail: "Competencia panamericana oficial con selecciones de 8 países y +100 artistas.",
  },
  {
    year: "2018",
    category: "Premios",
    title: "1.er Lugar — Full Color",
    event: "Ajayu Tattoo Convención Internacional",
    location: "La Paz, Bolivia",
    detail: "Artista invitado especial y campeón de la categoría Full Color.",
  },
  {
    year: "2018",
    category: "Premios",
    title: "Medalla — Categoría Fusión",
    event: "Expo Tattoo Bogotá",
    location: "Bogotá, Colombia",
    detail: "Reconocimiento internacional representando a Bolivia en una de las exposiciones de mayor tradición.",
  },
  {
    year: "2018",
    category: "Premios",
    title: "2.º Lugar — Tradicional & Jurado Oficial",
    event: "Art Tattoo Bolivia Convention",
    location: "La Paz, Bolivia",
    detail: "Podio en categoría Tradicional y miembro del panel internacional junto a Mauro Scorpio y Edward Poch.",
  },
  {
    year: "2017",
    category: "Premios",
    title: "1.er Lugar — Mejor Tatuaje del Evento",
    event: "1.ª Convención Latinoamericana de Tatuajes",
    location: "Santa Cruz, Bolivia",
    detail: "Máximo galardón general del evento en el Centro Boliviano Americano.",
  },
  {
    year: "2017",
    category: "Premios",
    title: "2.º Lugar Best of the Event · Traditional Black & Grey",
    event: "Panamerican Expo Piel (Selección Bolivia)",
    location: "Santiago, Chile",
    detail: "Medalla oficial como parte de la Selección Bolivia y jurado en Miss Tattoo Expo Piel.",
  },
  {
    year: "2017",
    category: "Jurado",
    title: "Jurado Oficial Internacional",
    event: "Expo Tattoo Jujuy Ledesma",
    location: "Jujuy, Argentina",
    detail: "Evaluación de Realismo, Neotradicional, Oriental, New School y Best of Event.",
  },
  {
    year: "2016",
    category: "Organizador",
    title: "1.º Cochabamba Tattoo Fest",
    event: "Salón de Eventos La Riviera",
    location: "Cochabamba, Bolivia",
    detail: "Inicio del festival más importante del centro de Sudamérica (+80 artistas e invitados Récord Guinness).",
  },
  {
    year: "2015",
    category: "Premios",
    title: "1.er Lugar New School · Best of Day · Best of Event",
    event: "Tucumán Tattoo Festival",
    location: "Tucumán, Argentina",
    detail: "Tres trofeos mayores en un solo festival internacional.",
  },
  {
    year: "2015",
    category: "Premios",
    title: "1.er Lugar Neotradicional & 2.º Lugar Fusión",
    event: "1.º Jujuy Tattoo Expo & 1.º Panamericano Patagonia",
    location: "Jujuy & Río Gallegos, Argentina",
    detail: "Doble podio internacional en el circuito argentino el mismo año.",
  },
  {
    year: "2014",
    category: "Premios",
    title: "2.º Lugar — Full Color",
    event: "Convención Internacional de Tatuajes",
    location: "Huancayo, Perú",
    detail: "Primer trofeo internacional fuera de Bolivia en categoría Full Color.",
  },
];

export const CAROUSEL_ARTISTS: ResidentArtistProfile[] = [
  {
    id: "elvis",
    name: "Elvis Sossa",
    role: "Artista Principal & Fundador",
    heroEyebrow: "Master Tattoo Artist · Cochabamba Ink",
    specialty: "Realismo · Neotradicional · New School · Full Color · Free Hand",
    experience: "16+",
    focusStat: "44+ Convenciones",
    avatarUrl: elvisAvatar,
    heroImageUrl: elvisHeroCutout,
    portfolioIds: [
      "elvis-15",
      "elvis-14",
      "elvis-1",
      "elvis-5",
      "elvis-7",
      "elvis-9",
      "elvis-3",
      "elvis-12",
      "elvis-4",
      "elvis-6",
      "elvis-2",
      "elvis-8",
      "elvis-11",
      "elvis-10",
      "elvis-13",
    ],
    bio: "Artista innato y referente del tatuaje estilo libre boliviano. Pasó del trabajo en la construcción a fundar Cochabamba Ink Tattoo Studio, organizar el Cochabamba Tattoo Fest y representar a Bolivia como ganador Best of Show y jurado internacional.",
    isFounder: true,
  },
  {
    id: "manalii",
    name: "Manalii",
    role: "Artista Residente · Cochabamba Ink",
    heroEyebrow: "Tatuajitos con Amor ♡ · Cochabamba Ink",
    specialty: "Colorido · Delicado · Fuera de lo Convencional · Diseño de Autor",
    experience: "♡",
    experienceLabel: "Tatuajitos",
    experienceDesc: "Cada tatuaje hecho con paciencia, delicadeza y muchísimo cariño",
    focusStat: "Con Amor",
    avatarUrl: artistManalii,
    heroImageUrl: artistManaliiCutout,
    portfolioIds: [
      "manalii-1",
      "manalii-2",
      "manalii-3",
      "manalii-4",
      "manalii-5",
      "manalii-6",
      "manalii-7",
      "manalii-8",
      "manalii-9",
    ],
    bio: `Soy Manalii y hago tatuajitos con amor. ♡

Encontré en el tatuaje un lugar donde mi imaginación puede volar libremente, donde puedo perderme creando y convertir pequeñas ideas en algo que vivirá para siempre en la piel.

Me encanta tatuar desde lo más raro, extraño e imperfecto hasta lo más colorido, delicado y hermoso. Me gusta encontrar belleza donde otros ven rareza, y encontrar magia en todo aquello que merece existir fuera de lo convencional.

Cada tatuaje está hecho con paciencia, delicadeza y muchísimo cariño. Amo conocer a las personas detrás de cada diseño, conectar con sus historias y hacer que la experiencia de tatuarse sea tan bonita como la pieza que se llevan, de principio a fin.

No quiero limitarme a una sola forma de crear; quiero seguir explorando, experimentando y llenando de magia cada pequeño universo que llega a mis manos.

Porque para mí, toda forma de belleza merece un lugar en la piel.`,
  },
  {
    id: "paul",
    name: "Paul Cadena",
    role: 'Artista Residente · Alias "Escribe"',
    heroEyebrow: "Escribe · Black & Grey · Estilo Fusión",
    specialty: "Black & Grey · Estilo Fusión · Lettering · Anatomía",
    experience: "9+",
    experienceLabel: "Años",
    experienceDesc: "Años de experiencia en Black & Grey y Estilo Fusión",
    focusStat: "Black & Grey · Fusión",
    avatarUrl: artistPaul,
    heroImageUrl: artistPaulCutout,
    portfolioIds: [
      "paul-reel",
      "paul-coverup",
      "paul-1",
      "paul-2",
      "paul-3",
      "paul-4",
      "paul-5",
      "paul-6",
      "paul-7",
      "paul-8",
    ],
    bio: `Hola, soy Paul Cadena, alias Escribe: creando arte para que lo lleves con actitud.

Con 9 años de experiencia, me especializo en Black and Grey y estilo fusión. Mi enfoque combina rigor técnico, detalle y lectura anatómica para diseñar piezas únicas que respeten el movimiento del cuerpo y perduren en el tiempo. Disfruto especialmente trabajar en tatuajes de fusión —combinaciones de estilos como negro y gris con lettering—, acompañando todo el proceso desde el boceto hasta la sesión.

Trabajo en COCHABAMBA INK, ubicado en la ciudad de Cochabamba, bajo estrictos estándares de bioseguridad y materiales descartables, buscando siempre que tu paso por la camilla sea cómodo y sin prisas. Revisa mis trabajos recientes o escríbeme para cotizar tu idea, será un placer atenderte.`,
  },
  {
    id: "claudio",
    name: "Claudio",
    role: "Artista Residente · Estilo Único",
    heroEyebrow: "Estilo Único · Autor · Cochabamba Ink",
    specialty: "Estilo Único · Realismo Escultórico · Mitología · Piezas de Autor",
    experience: "100%",
    experienceLabel: "Estilo",
    experienceDesc: "Identidad visual propia y diseño personalizado en cada sesión",
    focusStat: "Estilo Único",
    avatarUrl: artistClaudio,
    heroImageUrl: artistClaudioCutout,
    portfolioIds: [
      "claudio-1",
      "claudio-2",
      "claudio-3",
      "claudio-4",
    ],
    bio: `Soy Claudio, tatuador residente en Cochabamba Ink con un estilo propio e inconfundible.

Mi trabajo busca romper lo predecible: fusiono carácter, contraste marcado y composición de autor para transformar cada concepto en una pieza con personalidad única que destaque en la piel.

Cada proyecto se diseña desde cero junto al cliente bajo estrictos estándares de bioseguridad y materiales descartables en Cochabamba Ink. Escríbeme para conversar tu idea y llevarla al siguiente nivel.`,
  },
  {
    id: "iveth",
    name: "Iveth",
    role: "Body Piercer & Enfermera Profesional",
    heroEyebrow: "Enfermera de Formación · Piercer por Pasión",
    specialty: "Piercing Anatómico · Bioseguridad Clínica · Joyería Titanio · Cuidados",
    experience: "100%",
    experienceLabel: "Bioseguridad",
    experienceDesc: "Enfermera de formación · Técnica clínica, higiene y seguimiento",
    focusStat: "Enfermera · Piercer",
    avatarUrl: artistIveth,
    heroImageUrl: artistIvethCutout,
    portfolioIds: [
      "iveth-1",
      "iveth-2",
      "iveth-3",
      "iveth-4",
      "iveth-5",
      "iveth-6",
    ],
    bio: `Hola, soy Iveth: enfermera de formación, piercer por pasión.

Nacida en Cochabamba y formada profesionalmente en Oruro, soy enfermera y encontré en el mundo del piercing una manera de combinar mis conocimientos en salud con mi interés por el arte corporal, la estética y los detalles.

Para mí, realizar un piercing va mucho más allá de una perforación. Es un procedimiento que requiere conocimiento anatómico, precisión, responsabilidad y respeto por cada persona que confía en mi trabajo.

Mi formación en enfermería es parte fundamental de mi identidad profesional y de la manera en que entiendo este oficio. Me permite darle especial importancia a la bioseguridad, la higiene, la técnica y los cuidados posteriores, procurando que cada experiencia sea tan segura como satisfactoria.

Actualmente desarrollo mi trabajo en Cochabamba Ink, un espacio donde busco ofrecer una atención personalizada, orientar a cada cliente y ayudarle a encontrar la perforación que mejor represente su estilo y personalidad.

Creo que el arte corporal y el cuidado profesional deben ir siempre de la mano. Por eso, cada detalle importa: desde la primera consulta hasta el seguimiento de tu perforación.

Mi compromiso es trabajar con pasión, conocimiento y responsabilidad, porque tu confianza merece lo mejor.`,
  },
  {
    id: "kevin",
    name: "Kevin",
    role: "Artista Residente · Blackwork & Precisión",
    heroEyebrow: "Blackwork · Contraste & Detalle · Cochabamba Ink",
    specialty: "Blackwork · Fine Line · Contraste · Diseño Personalizado",
    experience: "5+",
    experienceLabel: "Años",
    experienceDesc: "Años de trayectoria en Blackwork, técnica y precisión",
    focusStat: "Blackwork · Contraste",
    avatarUrl: artistKevin,
    heroImageUrl: artistKevinCutout,
    portfolioIds: [
      "kevin-1",
      "kevin-2",
      "kevin-3",
      "kevin-4",
      "kevin-5",
      "kevin-6",
      "kevin-7",
      "kevin-8",
      "kevin-9",
      "kevin-10",
      "kevin-11",
    ],
    bio: `Mi nombre es Kevin, tengo 26 años de edad y soy tatuador en la ciudad de Cochabamba con 5 años de trayectoria en el arte corporal, enfocado en desarrollar trabajos que combinan técnica, creatividad y precisión.

A lo largo de mi formación he consolidado mis habilidades principalmente en el estilo Blackwork, desarrollando una especial atención por la composición, el contraste y los detalles.

Me caracterizo por mantener un compromiso constante con la calidad de mi trabajo, la atención personalizada y las buenas prácticas de higiene y bioseguridad, buscando ofrecer un servicio profesional que refleje dedicación, responsabilidad y respeto por el arte corporal.`,
  },
];

export const STUDIO_TEAM: StudioArtist[] = [
  {
    name: "Elvis Sossa",
    role: "Director · Master Tattoo Artist",
    specialty: "Realismo · Neotradicional · New School · Full Color · Free Hand",
    bio: "Artista innato con 16+ años de trayectoria, 44+ convenciones internacionales, jurado oficial y organizador del Cochabamba Tattoo Fest.",
    featured: true,
  },
  {
    name: "Manalii",
    role: "Artista Residente · Cochabamba Ink",
    specialty: "Colorido · Delicado · Cybersigilism · Anime · Fine Line",
    bio: "Tatuajitos hechos con amor, paciencia y delicadeza: desde lo más raro y fuera de lo convencional hasta lo más colorido y mágico en la piel.",
  },
  {
    name: 'Paul Cadena "Escribe"',
    role: "Artista Residente · 9+ Años",
    specialty: "Black & Grey · Estilo Fusión · Lettering · Lectura Anatómica",
    bio: "Creando arte para que lo lleves con actitud: rigor técnico, detalle y combinaciones de negro y gris con lettering que respetan el movimiento del cuerpo.",
  },
  {
    name: "Claudio",
    role: "Artista Residente · Estilo Único",
    specialty: "Estilo Único · Escultura Clásica · Contraste · Piezas de Autor",
    bio: "Propuesta artística personal e inconfundible en Cochabamba Ink, enfocada en composiciones con carácter y diseño a medida.",
  },
  {
    name: "Iveth",
    role: "Body Piercer & Enfermera",
    specialty: "Piercing Anatómico · Bioseguridad Clínica · Joyería Titanio",
    bio: "Enfermera de formación y piercer por pasión: precisión anatómica, higiene hospitalaria y acompañamiento completo en cada perforación.",
  },
  {
    name: "Kevin",
    role: "Artista Residente · 5+ Años",
    specialty: "Blackwork · Fine Line · Composición & Alto Contraste",
    bio: "Tatuador cochabambino de 26 años enfocado en Blackwork, contraste marcado, precisión técnica y estricto compromiso con la bioseguridad.",
  },
];

export const STUDIO_SERVICES = [
  {
    title: "Realismo & Black and Grey",
    description: "Retratos, sombras profundas y piezas de alto contraste con acabados fotorrealistas.",
  },
  {
    title: "Neotradicional & Full Color",
    description: "Categorías premiadas internacionalmente: saturación intensa, líneas sólidas y volumen.",
  },
  {
    title: "Japonés, New School & Free Hand",
    description: "Composiciones dinámicas dibujadas a mano alzada adaptadas a la anatomía del cuerpo.",
  },
  {
    title: "Fine Line, Geometría & Cover-Up",
    description: "Trazos precisos, lettering editorial y cobertura profesional de tatuajes previos.",
  },
] as const;

export const PRICING_TIERS = [
  {
    name: "Pieza de Autor Pequeña",
    detail: "Hasta 8 cm · Fine line, lettering o símbolo personalizado",
    duration: "1 – 2 horas",
    prompt: "Hola Cochabamba Ink, quiero cotizar un tatuaje pequeño con el estudio.",
  },
  {
    name: "Media Sesión",
    detail: "Antebrazo, pantorrilla o pieza mediana a color o Black & Grey",
    duration: "3 – 4 horas",
    prompt: "Hola Cochabamba Ink, quiero cotizar una media sesión.",
  },
  {
    name: "Sesión Master / Proyecto Grande",
    detail: "Realismo, manga completa, espalda o pieza de colección con Elvis Sossa",
    duration: "6+ horas",
    prompt: "Hola Cochabamba Ink, quiero agendar una sesión Master con Elvis Sossa.",
  },
] as const;

export const DOSSIER_CHAPTERS: Array<{
  id: DossierPage["chapter"];
  label: string;
  startIndex: number;
}> = [
  { id: "Portada", label: "Portada", startIndex: 0 },
  { id: "Currículum", label: "Currículum (2)", startIndex: 1 },
  { id: "Premios", label: "Premios (11)", startIndex: 3 },
  { id: "Jurado", label: "Jurado (11)", startIndex: 14 },
  { id: "Organizadas", label: "Organizadas (9)", startIndex: 25 },
  { id: "Asistidas", label: "Asistidas (12)", startIndex: 34 },
];

export const DOSSIER_PAGES: DossierPage[] = [
  {
    id: "cover",
    chapter: "Portada",
    title: "Elvis Sossa",
    subtitle: "Dossier Oficial & Libro de Trayectoria · 2004 – Presente",
    isCover: true,
  },
  ...Array.from({ length: 2 }, (_, i) => ({
    id: `curriculum-${i + 1}`,
    chapter: "Currículum" as const,
    title: `Currículum Profesional · Hoja ${i + 1}`,
    subtitle: "Formación en Bellas Artes & Experiencia Internacional",
    imageUrl: `/dossier/curriculum-${i + 1}.webp`,
  })),
  ...Array.from({ length: 11 }, (_, i) => ({
    id: `premios-${i + 1}`,
    chapter: "Premios" as const,
    title: `Palmarés & Trofeos · Registro ${i + 1}`,
    subtitle: "Premios Internacionales (2014 – 2022)",
    imageUrl: `/dossier/premios-${i + 1}.webp`,
  })),
  ...Array.from({ length: 11 }, (_, i) => ({
    id: `jurado-${i + 1}`,
    chapter: "Jurado" as const,
    title: `Jurado Internacional · Registro ${i + 1}`,
    subtitle: "Panel Oficial en Convenciones de Sudamérica (2017 – 2024)",
    imageUrl: `/dossier/jurado-${i + 1}.webp`,
  })),
  ...Array.from({ length: 9 }, (_, i) => ({
    id: `organizadas-${i + 1}`,
    chapter: "Organizadas" as const,
    title: `Convenciones Organizadas · Registro ${i + 1}`,
    subtitle: "Cochabamba Tattoo Fest & Panamericano (2015 – 2023)",
    imageUrl: `/dossier/organizadas-${i + 1}.webp`,
  })),
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `asistidas-${i + 1}`,
    chapter: "Asistidas" as const,
    title: `Convenciones Asistidas · Registro ${i + 1}`,
    subtitle: "44+ Convenciones Globales & Exposiciones",
    imageUrl: `/dossier/asistidas-${i + 1}.webp`,
  })),
];

export const STORE_DROPS = [
  {
    name: "Apparel Cochabamba Ink",
    detail: "Poleras oversize, hoodies y gorras edición limitada negro & carmesí.",
    tag: "Colección Cápsula",
  },
  {
    name: "Aftercare & Bálsamos",
    detail: "Cremas cicatrizantes, jabones neutros y cuidado profesional post-tatuaje.",
    tag: "Cuidado Oficial",
  },
  {
    name: "Láminas & Prints de Autor",
    detail: "Ilustraciones originales firmadas y numeradas por el equipo del estudio.",
    tag: "Edición Numerada",
  },
] as const;

export const STUDIO_PROCESS = [
  {
    step: "01",
    title: "Consulta & Concepto",
    description:
      "Evaluamos tu idea, referencias, zona anatómica y estilo ideal por WhatsApp o en el estudio.",
  },
  {
    step: "02",
    title: "Diseño a Medida",
    description:
      "Composición exclusiva adaptada a la musculatura y flujo del cuerpo, con trazo de artista innato.",
  },
  {
    step: "03",
    title: "Sesión 100% Estéril",
    description:
      "Cabinas privadas en Calle Baptista #S0111, agujas descartables y pigmentos certificados.",
  },
  {
    step: "04",
    title: "Curación & Seguimiento",
    description:
      "Guía detallada de cuidados post-sesión y control de cicatrización para preservar cada detalle.",
  },
] as const;

export const ELVIS_INTERVIEW = {
  publication: "World Tattoo Events · Revista Tattoo",
  title: "El auge del tatuaje estilo libre boliviano",
  date: "23 de abril de 2026 · Desde Bolivia",
  url: "https://www.worldtattooevents.com/user/elvis-sossa",
  interviewsUrl: "https://www.worldtattooevents.com/tattoo-magazine/interviews",
  wordOfIdentity: "Evolución",
  leadQuote:
    "El tatuaje es «arte andante» que conecta a personas de todo el mundo; fue la herramienta que transformó mi destino, pasando del trabajo en la construcción a las artes.",
  intro:
    "Propietario de Cochabamba Ink y organizador del Cochabamba Tattoo Fest, Elvis Sossa ha construido una carrera definida por la evolución técnica, el dominio de la mecánica de máquinas y el compromiso con profesionalizar la industria del tatuaje boliviano ante el escenario mundial.",
  pillars: [
    {
      label: "En una palabra",
      value: "Evolución",
      detail: "Nunca sentirse un producto terminado; estudiar arte, anatomía y tecnología cada día.",
    },
    {
      label: "Filosofía técnica",
      value: "«No es la flecha, es el indio»",
      detail: "Versatilidad absoluta entre máquinas tipo pen y bobinas clásicas, con formación en mecánica.",
    },
    {
      label: "Cuidado & calidad",
      value: "50% Artista · 50% Cliente",
      detail: "Prioridad total a la calidad sobre la velocidad, higiene impecable y paciencia en la curación.",
    },
  ],
  highlights: [
    {
      number: "01",
      topic: "Origen & Evolución",
      question: "¿Qué significa tatuar para ti personalmente?",
      answer:
        "Es el propósito de mi vida y la herramienta que me permitió transformar mi destino, pasando del trabajo en la construcción a las artes. Todo comenzó con la curiosidad de llevar el dibujo a un lienzo permanente y vivo que viaja por el mundo sobre la piel.",
    },
    {
      number: "02",
      topic: "Origen & Evolución",
      question: "¿Cómo empezó tu camino profesional y quién te impulsó?",
      answer:
        "Mi hermano, Yuri Sossa, rompió la barrera familiar al tatuarme primero y animarme a seguir adelante porque siempre supo que me encantaba dibujar. Luego, tras asistir a una convención en Buenos Aires, decidí dedicar mi vida a este lenguaje artístico universal.",
    },
    {
      number: "03",
      topic: "Origen & Evolución",
      question: "¿Cómo fue tu aprendizaje técnico en Argentina?",
      answer:
        "Tuve la suerte de ser guiado por Guillermo Caldentey de Canserbero Tattoo Supply y aprender junto a Horacio Gonzales y Cristian Fernández. Allí aprendí no solo sobre el tatuaje, sino también sobre mecánica de máquinas y mantenimiento de equipos.",
    },
    {
      number: "04",
      topic: "Técnica & Estilo Libre",
      question: "¿Cómo definirías tu estilo actual y tu proceso de diseño?",
      answer:
        "Es un enfoque de estilo libre en constante evolución, donde fusiono técnicas de múltiples estilos —alto contraste, color saturado, realismo y nueva escuela— en una sola pieza. Empiezo fotografiando la zona anatómica para diseñar digitalmente directo sobre la piel.",
    },
    {
      number: "05",
      topic: "Técnica & Estilo Libre",
      question: "¿Qué herramientas prefieres y qué diferencia a un tatuador excelente?",
      answer:
        "Trabajo tanto con máquinas tipo pen como con bobinas clásicas: «No es la flecha, es el indio». Lo que distingue a un tatuador excelente es la atención al detalle y comprender la anatomía humana para que el diseño pertenezca verdaderamente al cuerpo.",
    },
    {
      number: "06",
      topic: "Técnica & Estilo Libre",
      question: "¿Cuál es tu consejo número uno de cuidados y qué opinas de la IA?",
      answer:
        "Impecable higiene y paciencia: un gran tatuaje es 50% el artista y 50% el cuidado posterior. Sobre la IA, la uso solo como herramienta de referencia; la visión artística y la ejecución humana siguen siendo insustituibles.",
    },
    {
      number: "07",
      topic: "Convenciones & Premios",
      question: "¿Qué papel han jugado las convenciones y tus premios?",
      answer:
        "Las convenciones impulsaron mi carrera: Best of Show en Tucumán (Argentina) y Santa Cruz (Bolivia), 1er Lugar Nueva Escuela en Santa Cruz, 1er Lugar Full Color en La Paz y 1er Lugar Neo-Tradicional en Jujuy, además de participar como jurado internacional.",
    },
    {
      number: "08",
      topic: "Convenciones & Premios",
      question: "¿Cuál fue el hito que marcó un antes y un después?",
      answer:
        "Mi participación en convenciones panamericanas en Argentina, Chile y Colombia, y organizar el evento Panamericano 2019 junto a Robbie Ice durante el Cochabamba Tattoo Fest, demostrando que Bolivia compite en cualquier escenario internacional.",
    },
    {
      number: "09",
      topic: "Legado & Filosofía",
      question: "¿Cuál es tu mayor logro y qué legado quieres dejar?",
      answer:
        "Pasar de las obras de construcción a dirigir mi propio estudio y organizar un festival internacional. Quiero ser recordado como alguien que abrió puertas, formó a nuevos artistas y profesionalizó el tatuaje en Bolivia.",
    },
    {
      number: "10",
      topic: "Legado & Filosofía",
      question: "¿Qué consejo le das a futuros tatuadores y a los lectores?",
      answer:
        "No apresures el proceso: estudia arte, aprende a dibujar y respeta el oficio. El tatuaje es un maratón, no un sprint. No tengas miedo de perseguir tus sueños y mantén siempre viva tu curiosidad.",
    },
  ] as InterviewQA[],
} as const;
