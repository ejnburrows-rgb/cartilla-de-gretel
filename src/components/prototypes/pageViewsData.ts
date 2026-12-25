export type PrototypeMode = "faithful" | "focus";

export type WorkbookPageNumber = 1 | 2 | 3 | 4 | 5 | 6 | 20 | 21 | 22;

export const WORKBOOK_PAGE_ORDER: WorkbookPageNumber[] = [
  1, 2, 3, 4, 5, 6, 20, 21, 22,
];

export interface MediaItem {
  id: string;
  label: string;
  image?: string;
  audio?: string;
  correct?: boolean;
  isExample?: boolean;
  isNumberOne?: boolean;
}

export interface Page1Row {
  id: string;
  anchor: MediaItem;
  options: MediaItem[];
}

export interface Page2Row {
  id: string;
  vowel: "a" | "e" | "i" | "o" | "u";
  anchorImage: string;
  anchorLabel: string;
  anchorAudio?: string;
  options: MediaItem[];
}

export interface Page3Item {
  id: string;
  vowel: "o" | "a" | "i" | "e" | "u";
  label: string;
  image: string;
  audio?: string;
  side: "left" | "right";
}

export interface Page20Group {
  id: string;
  target: "ma" | "me" | "mi" | "mo" | "mu";
  words: {
    id: string;
    word: string;
    syllables: string[];
    correctIndices: number[];
    audio?: string;
  }[];
}

export interface Page22Card {
  id: string;
  word: string;
  prefix: string;
  suffix: string;
  options: [string, string];
  correct: string;
  audio?: string;
}

export const CARTILLA_COLORS = {
  teal: "#01696f",
  tealLight: "#138a72",
  forest: "#2a7d4f",
  orange: "#d4541a",
  gold: "#e8a820",
  cream: "#fffdf7",
  ink: "#223035",
  mutedInk: "#526369",
  softMint: "#e6f4ee",
  softTeal: "#e8f4f4",
  softCream: "#fbf6ea",
} as const;

export const DRAWING_PALETTE = [
  { id: "teal", label: "Verde azulado", hex: "#01696f" },
  { id: "teal-light", label: "Turquesa", hex: "#138a72" },
  { id: "forest", label: "Verde bosque", hex: "#2a7d4f" },
  { id: "orange", label: "Naranja", hex: "#d4541a" },
  { id: "gold", label: "Dorado", hex: "#e8a820" },
  { id: "ink", label: "Carbón", hex: "#223035" },
] as const;

export const MATCH_LINE_COLORS: Record<string, string> = {
  o: "#d4541a",
  a: "#01696f",
  i: "#2a7d4f",
  e: "#e8a820",
  u: "#138a72",
};

/** Helper: only verified existing artwork paths in /public/cartilla/art */
const ART = {
  abrigo: "/cartilla/art/optimized/workbook/leccion-1/abrigo.png",
  iman: "/cartilla/art/optimized/workbook/leccion-1/iman.svg",
  abanico: "/cartilla/art/optimized/workbook/leccion-1/abanico.svg",
  oso: "/cartilla/art/optimized/workbook/leccion-1/oso.svg",
  isla: "/cartilla/art/optimized/workbook/leccion-1/isla.svg",
  avion: "/cartilla/art/optimized/workbook/leccion-1/avion.svg",
  aro: "/cartilla/art/delivery/faithful/768/vocal-a/aro.webp",
  escalera: "/cartilla/art/optimized/workbook/leccion-1/escalera.svg",
  uno: "/cartilla/art/optimized/workbook/leccion-1/uno.svg",
  escuela: "/cartilla/art/optimized/workbook/leccion-1/escuela.png",
  oreja: "/cartilla/art/optimized/workbook/leccion-1/oreja.svg",
  uniforme: "/cartilla/art/delivery/faithful/768/vocal-u/uniforme.webp",
  una: "/cartilla/art/optimized/workbook/leccion-1/una.svg",
  oveja: "/cartilla/art/optimized/workbook/leccion-1/oveja.svg",
  elefante: "/cartilla/art/delivery/faithful/768/vocal-e/elefante.webp",
  ojo: "/cartilla/art/approved/lesson-3/ojo.png",
  elote: "/cartilla/art/optimized/workbook/leccion-1/maiz.png",
  abeja: "/cartilla/art/approved/lesson-3/abeja.jpg",
  olla: "/cartilla/art/optimized/workbook/leccion-1/olla.svg",
  anillo: "/cartilla/art/optimized/flipchart-native/p005-anillo.png",
  manzana: "/cartilla/art/delivery/faithful/384/leccion-1/manzana.webp",
  libro: "/cartilla/art/delivery/faithful/384/leccion-1/libro.webp",
  casa: "/cartilla/art/optimized/flipchart-native/p054-casa.png",
  arbol: "/cartilla/art/delivery/faithful/384/vocal-a/arbol.webp",
  estrella: "/cartilla/art/optimized/flipchart-native/p006-estrella.png",
  taza: "/cartilla/art/delivery/faithful/384/leccion-1/taza.webp",
  indio: "/cartilla/art/optimized/flipchart-native/p007-indio.png",
  pera: "/cartilla/art/delivery/faithful/384/leccion-1/pera.webp",
  pajaro: "/cartilla/art/delivery/faithful/384/leccion-1/pajaro.webp",
  carro: "/cartilla/art/delivery/faithful/384/leccion-1/carro.webp",
  globo: "/cartilla/art/delivery/faithful/384/leccion-1/globo.webp",
  caramelo: "/cartilla/art/delivery/faithful/384/leccion-1/dulce.webp",
  iglesia: "/cartilla/art/delivery/faithful/384/vocal-i/iglesia.webp",
  ocho: "/cartilla/art/optimized/flipchart-native/p004-ocho.png",
  arana: "/cartilla/art/optimized/flipchart-native/p005-arana.png",
  escoba: "/cartilla/art/optimized/flipchart-native/p003-escoba.png",
  ola: "/cartilla/art/delivery/faithful/384/vocal-o/ola.webp",
  iglu: "/cartilla/art/optimized/flipchart-native/p007-iglu.png",
  alas: "/cartilla/art/delivery/faithful/384/vocal-a/alas.webp",
  uvas: "/cartilla/art/delivery/faithful/384/vocal-u/uvas.webp",
} as const;

/** Helper: only verified existing Gretel recorded MP3 paths. Missing = undefined (silence). */
const AUDIO = {
  abrigo: "/audio/voz/vocabulario/abrigo.mp3",
  iman: "/audio/voz/vocabulario/im%C3%A1n.mp3",
  abanico: "/audio/voz/vocabulario/abanico.mp3",
  oso: "/audio/voz/vocabulario/oso.mp3",
  isla: "/audio/voz/vocabulario/isla.mp3",
  avion: "/audio/voz/vocabulario/avi%C3%B3n.mp3",
  aro: "/audio/voz/vocabulario/aro.mp3",
  escalera: "/audio/voz/vocabulario/escalera.mp3",
  uno: "/audio/voz/vocabulario/uno.mp3",
  escuela: "/audio/voz/vocabulario/escuela.mp3",
  oreja: "/audio/voz/vocabulario/oreja.mp3",
  uniforme: "/audio/voz/vocabulario/uniforme.mp3",
  una: "/audio/voz/vocabulario/u%C3%B1a.mp3",
  oveja: "/audio/voz/vocabulario/oveja.mp3",
  elefante: "/audio/voz/vocabulario/elefante.mp3",
  abeja: "/audio/voz/vocabulario/abeja.mp3",
  olla: "/audio/voz/vocabulario/olla.mp3",
  anillo: "/audio/voz/vocabulario/anillo.mp3",
  manzana: "/audio/voz/vocabulario/manzana.mp3",
  libro: "/audio/voz/vocabulario/libro.mp3",
  casa: "/audio/voz/vocabulario/casa.mp3",
  arbol: "/audio/voz/vocabulario/%C3%A1rbol.mp3",
  estrella: "/audio/voz/vocabulario/estrella.mp3",
  indio: "/audio/voz/vocabulario/indio.mp3",
  taza: "/audio/voz/vocabulario/taza.mp3",
  pera: "/audio/voz/vocabulario/pera.mp3",
  pajaro: "/audio/voz/vocabulario/p%C3%A1jaro.mp3",
  carro: "/audio/voz/vocabulario/carro.mp3",
  globo: "/audio/voz/vocabulario/globo.mp3",
  iglesia: "/audio/voz/vocabulario/iglesia.mp3",
  ocho: "/audio/voz/vocabulario/ocho.mp3",
  arana: "/audio/voz/vocabulario/ara%C3%B1a.mp3",
  escoba: "/audio/voz/vocabulario/escoba.mp3",
  ola: "/audio/voz/vocabulario/ola.mp3",
  iglu: "/audio/voz/vocabulario/igl%C3%BA.mp3",
  alas: "/audio/voz/vocabulario/alas.mp3",
  uvas: "/audio/voz/vocabulario/uvas.mp3",
  amo: "/audio/voz/vocabulario/amo.mp3",
  mama: "/audio/voz/vocabulario/mam%C3%A1.mp3",
  meme: "/audio/voz/vocabulario/meme.mp3",
  mima: "/audio/voz/vocabulario/mima.mp3",
  mono: "/audio/voz/vocabulario/mono.mp3",
  mumi: "/audio/voz/vocabulario/mumi.mp3",
} as const;

export const PAGE_META: Record<
  WorkbookPageNumber,
  {
    lesson: number;
    borderSide: "left" | "right";
    title: string;
    instruction: string;
    recommendations: string[];
  }
> = {
  1: {
    lesson: 1,
    borderSide: "right",
    title: "Sonido inicial igual",
    instruction:
      "Circula los dibujos de las palabras en cada línea horizontal que comienzan con el mismo sonido.",
    recommendations: [
      "La columna izquierda en verde claro es solo el modelo para escuchar; no se puede seleccionar ni marcar.",
      "El estudiante escucha primero la palabra guía y luego toca el dibujo de la derecha que empieza igual.",
      "En la Vista Enfoque Digital, el foco por fila ayuda a los niños de K–1 a no distraerse con las otras hileras.",
      "Cuando falta una grabación de voz de Gretel, el botón muestra una onda visual silenciosa.",
    ],
  },
  2: {
    lesson: 1,
    borderSide: "left",
    title: "Vocal y dibujo",
    instruction: "Circula el dibujo que comienza con la vocal del recuadro.",
    recommendations: [
      "En la Vista Página Completa se respetan exactamente las vocales verdes minúsculas (a, e, i, o, u) del libro impreso.",
      "En la Vista Enfoque Digital, el maestro puede activar la opción para mostrar la imagen de apoyo junto a la vocal.",
      "Las respuestas correctas son únicas por fila: anillo, estrella, indio, oso y uniforme.",
    ],
  },
  3: {
    lesson: 1,
    borderSide: "right",
    title: "Une la vocal con su dibujo",
    instruction: "Traza una línea de la vocal al dibujo que le corresponde.",
    recommendations: [
      "Tocar primero una vocal y luego su dibujo traza una línea recta de color único, sin flechas que salten.",
      "El estudiante puede tocar cualquier pareja conectada para quitar la línea y volver a intentarlo.",
      "La barra central usa letras clásicas Andika ampliadas con la 'a' de un solo piso para facilitar la lectura.",
    ],
  },
  4: {
    lesson: 2,
    borderSide: "left",
    title: "Marca con X las palabras con O o",
    instruction: "Marca con una x los dibujos que comienzan con O o.",
    recommendations: [
      "Se corrigió el número 1 para que se vea derecho y se usa la ilustración aprobada de un solo ojo.",
      "Cada toque alterna una X de color grande y clara, ideal para pantallas táctiles y tabletas.",
      "Total de respuestas correctas: 8 dibujos (ola, oso, oveja, oreja, olla, ocho, oso y ojo).",
    ],
  },
  5: {
    lesson: 2,
    borderSide: "right",
    title: "Rueda de la vocal Oo",
    instruction:
      "Traza una línea desde la vocal Oo hasta el dibujo de la palabra que comienza con Oo.",
    recommendations: [
      "La línea de ejemplo hacia 'ola' (abajo a la izquierda) ya viene trazada igual que en el libro físico.",
      "El estudiante toca el centro Oo y luego cada dibujo que empieza con o (oveja, ojo, oreja, olla y oso).",
      "Las líneas rectas se adaptan automáticamente a computadora, tableta y teléfono sin desplazarse.",
    ],
  },
  6: {
    lesson: 2,
    borderSide: "left",
    title: "Trazar O o y dibujar",
    instruction: "Escribe con tu mejor letra.",
    recommendations: [
      "Las dos líneas de escritura primaria respetan el trazo sólido/punteado/sólido y la flecha verde 1 para O y o.",
      "La Vista Enfoque Digital ofrece dos pestañas grandes ('1. Trazar O y o' y '2. Dibujar') para dar más espacio en el teléfono.",
      "El área de dibujo inferior incluye los 6 colores oficiales de La Cartilla de Gretel y botón para borrar.",
    ],
  },
  20: {
    lesson: 7,
    borderSide: "left",
    title: "Encierra la sílaba",
    instruction: "Encierra en un círculo la sílaba correspondiente.",
    recommendations: [
      "Cada palabra está separada en sílabas individuales tocables para que el estudiante encierre la correcta.",
      "Las ramas visuales unen cada sílaba guía (ma, me, mi, mo, mu) con sus dos filas de palabras.",
      "La tipografía Andika ampliada mejora el reconocimiento de letras en pantallas pequeñas y pizarras digitales.",
    ],
  },
  21: {
    lesson: 7,
    borderSide: "right",
    title: "Lectura con Mm",
    instruction:
      "Lee las sílabas, las palabras y las oraciones con la letra Mm.",
    recommendations: [
      "Cada sílaba, palabra u oración se ilumina suavemente al tocarla para guiar la lectura en voz alta.",
      "En la Vista Enfoque Digital, el modo de oración por oración con botones Anterior y Siguiente reduce la carga visual.",
      "La palabra de enlace 'y' aparece destacada en el centro y en negrita dentro de la oración 3, tal como en el libro.",
    ],
  },
  22: {
    lesson: 7,
    borderSide: "left",
    title: "Completa palabras y escribe",
    instruction: "Completa las palabras con la sílaba correcta.",
    recommendations: [
      "Se corrigió el error de imprenta en 'Memo' (ahora muestra 'Me ___' en lugar de 'M ___').",
      "Al elegir la sílaba correcta, el estudiante puede ver la palabra completa formada dentro de la tarjeta.",
      "La parte inferior permite alternar entre escribir con teclado o trazar con el dedo o lápiz en líneas primarias.",
    ],
  },
};

export const PAGE_1_ROWS: Page1Row[] = [
  {
    id: "p1-r1",
    anchor: {
      id: "p1-r1-a",
      label: "abrigo",
      image: ART.abrigo,
      audio: AUDIO.abrigo,
    },
    options: [
      {
        id: "p1-r1-1",
        label: "imán",
        image: ART.iman,
        audio: AUDIO.iman,
        correct: false,
      },
      {
        id: "p1-r1-2",
        label: "abanico",
        image: ART.abanico,
        audio: AUDIO.abanico,
        correct: true,
      },
      {
        id: "p1-r1-3",
        label: "oso",
        image: ART.oso,
        audio: AUDIO.oso,
        correct: false,
      },
    ],
  },
  {
    id: "p1-r2",
    anchor: {
      id: "p1-r2-a",
      label: "isla",
      image: ART.isla,
      audio: AUDIO.isla,
    },
    options: [
      {
        id: "p1-r2-1",
        label: "avión",
        image: ART.avion,
        audio: AUDIO.avion,
        correct: false,
      },
      {
        id: "p1-r2-2",
        label: "imán",
        image: ART.iman,
        audio: AUDIO.iman,
        correct: true,
      },
      {
        id: "p1-r2-3",
        label: "aro",
        image: ART.aro,
        audio: AUDIO.aro,
        correct: false,
      },
    ],
  },
  {
    id: "p1-r3",
    anchor: {
      id: "p1-r3-a",
      label: "escalera",
      image: ART.escalera,
      audio: AUDIO.escalera,
    },
    options: [
      {
        id: "p1-r3-1",
        label: "uno",
        image: ART.uno,
        audio: AUDIO.uno,
        correct: false,
      },
      {
        id: "p1-r3-2",
        label: "escuela",
        image: ART.escuela,
        audio: AUDIO.escuela,
        correct: true,
      },
      {
        id: "p1-r3-3",
        label: "oreja",
        image: ART.oreja,
        audio: AUDIO.oreja,
        correct: false,
      },
    ],
  },
  {
    id: "p1-r4",
    anchor: {
      id: "p1-r4-a",
      label: "uniforme",
      image: ART.uniforme,
      audio: AUDIO.uniforme,
    },
    options: [
      {
        id: "p1-r4-1",
        label: "uña",
        image: ART.una,
        audio: AUDIO.una,
        correct: true,
      },
      {
        id: "p1-r4-2",
        label: "oveja",
        image: ART.oveja,
        audio: AUDIO.oveja,
        correct: false,
      },
      {
        id: "p1-r4-3",
        label: "elefante",
        image: ART.elefante,
        audio: AUDIO.elefante,
        correct: false,
      },
    ],
  },
  {
    id: "p1-r5",
    anchor: {
      id: "p1-r5-a",
      label: "ojo",
      image: ART.ojo,
      audio: undefined,
    },
    options: [
      {
        id: "p1-r5-1",
        label: "elote",
        image: ART.elote,
        audio: undefined,
        correct: false,
      },
      {
        id: "p1-r5-2",
        label: "abeja",
        image: ART.abeja,
        audio: AUDIO.abeja,
        correct: false,
      },
      {
        id: "p1-r5-3",
        label: "olla",
        image: ART.olla,
        audio: AUDIO.olla,
        correct: true,
      },
    ],
  },
];

export const PAGE_2_ROWS: Page2Row[] = [
  {
    id: "p2-a",
    vowel: "a",
    anchorImage: ART.abeja,
    anchorLabel: "abeja",
    anchorAudio: AUDIO.abeja,
    options: [
      {
        id: "p2-a-1",
        label: "anillo",
        image: ART.anillo,
        audio: AUDIO.anillo,
        correct: true,
      },
      {
        id: "p2-a-2",
        label: "manzana",
        image: ART.manzana,
        audio: AUDIO.manzana,
        correct: false,
      },
      {
        id: "p2-a-3",
        label: "libro",
        image: ART.libro,
        audio: AUDIO.libro,
        correct: false,
      },
    ],
  },
  {
    id: "p2-e",
    vowel: "e",
    anchorImage: ART.escalera,
    anchorLabel: "escalera",
    anchorAudio: AUDIO.escalera,
    options: [
      {
        id: "p2-e-1",
        label: "casa",
        image: ART.casa,
        audio: AUDIO.casa,
        correct: false,
      },
      {
        id: "p2-e-2",
        label: "árbol",
        image: ART.arbol,
        audio: AUDIO.arbol,
        correct: false,
      },
      {
        id: "p2-e-3",
        label: "estrella",
        image: ART.estrella,
        audio: AUDIO.estrella,
        correct: true,
      },
    ],
  },
  {
    id: "p2-i",
    vowel: "i",
    anchorImage: ART.isla,
    anchorLabel: "isla",
    anchorAudio: AUDIO.isla,
    options: [
      {
        id: "p2-i-1",
        label: "taza",
        image: ART.taza,
        audio: AUDIO.taza,
        correct: false,
      },
      {
        id: "p2-i-2",
        label: "indio",
        image: ART.indio,
        audio: AUDIO.indio,
        correct: true,
      },
      {
        id: "p2-i-3",
        label: "pera",
        image: ART.pera,
        audio: AUDIO.pera,
        correct: false,
      },
    ],
  },
  {
    id: "p2-o",
    vowel: "o",
    anchorImage: ART.ojo,
    anchorLabel: "ojo",
    anchorAudio: undefined,
    options: [
      {
        id: "p2-o-1",
        label: "pájaro",
        image: ART.pajaro,
        audio: AUDIO.pajaro,
        correct: false,
      },
      {
        id: "p2-o-2",
        label: "oso",
        image: ART.oso,
        audio: AUDIO.oso,
        correct: true,
      },
      {
        id: "p2-o-3",
        label: "carro",
        image: ART.carro,
        audio: AUDIO.carro,
        correct: false,
      },
    ],
  },
  {
    id: "p2-u",
    vowel: "u",
    anchorImage: ART.uniforme,
    anchorLabel: "uniforme",
    anchorAudio: AUDIO.uniforme,
    options: [
      {
        id: "p2-u-1",
        label: "uniforme",
        image: ART.uniforme,
        audio: AUDIO.uniforme,
        correct: true,
      },
      {
        id: "p2-u-2",
        label: "globo",
        image: ART.globo,
        audio: AUDIO.globo,
        correct: false,
      },
      {
        id: "p2-u-3",
        label: "caramelo",
        image: ART.caramelo,
        audio: undefined,
        correct: false,
      },
    ],
  },
];

export const PAGE_3_VOWELS: ("o" | "a" | "i" | "e" | "u")[] = [
  "o",
  "a",
  "i",
  "e",
  "u",
];

export const PAGE_3_ITEMS: Page3Item[] = [
  {
    id: "p3-iglesia",
    vowel: "i",
    label: "iglesia",
    image: ART.iglesia,
    audio: AUDIO.iglesia,
    side: "left",
  },
  {
    id: "p3-uno",
    vowel: "u",
    label: "uno",
    image: ART.uno,
    audio: AUDIO.uno,
    side: "left",
  },
  {
    id: "p3-ocho",
    vowel: "o",
    label: "ocho",
    image: ART.ocho,
    audio: AUDIO.ocho,
    side: "right",
  },
  {
    id: "p3-arana",
    vowel: "a",
    label: "araña",
    image: ART.arana,
    audio: AUDIO.arana,
    side: "right",
  },
  {
    id: "p3-escoba",
    vowel: "e",
    label: "escoba",
    image: ART.escoba,
    audio: AUDIO.escoba,
    side: "right",
  },
];

export const PAGE_4_ITEMS: MediaItem[] = [
  { id: "p4-1", label: "ola", image: ART.ola, audio: AUDIO.ola, correct: true },
  {
    id: "p4-2",
    label: "iglú",
    image: ART.iglu,
    audio: AUDIO.iglu,
    correct: false,
  },
  { id: "p4-3", label: "oso", image: ART.oso, audio: AUDIO.oso, correct: true },
  {
    id: "p4-4",
    label: "elote",
    image: ART.elote,
    audio: undefined,
    correct: false,
  },
  {
    id: "p4-5",
    label: "uña",
    image: ART.una,
    audio: AUDIO.una,
    correct: false,
  },
  {
    id: "p4-6",
    label: "oveja",
    image: ART.oveja,
    audio: AUDIO.oveja,
    correct: true,
  },
  {
    id: "p4-7",
    label: "alas",
    image: ART.alas,
    audio: AUDIO.alas,
    correct: false,
  },
  {
    id: "p4-8",
    label: "oreja",
    image: ART.oreja,
    audio: AUDIO.oreja,
    correct: true,
  },
  {
    id: "p4-9",
    label: "olla",
    image: ART.olla,
    audio: AUDIO.olla,
    correct: true,
  },
  {
    id: "p4-10",
    label: "uvas",
    image: ART.uvas,
    audio: AUDIO.uvas,
    correct: false,
  },
  {
    id: "p4-11",
    label: "ocho",
    image: ART.ocho,
    audio: AUDIO.ocho,
    correct: true,
  },
  {
    id: "p4-12",
    label: "uno",
    image: ART.uno,
    audio: AUDIO.uno,
    correct: false,
    isNumberOne: true,
  },
  {
    id: "p4-13",
    label: "araña",
    image: ART.arana,
    audio: AUDIO.arana,
    correct: false,
  },
  {
    id: "p4-14",
    label: "oso",
    image: ART.oso,
    audio: AUDIO.oso,
    correct: true,
  },
  {
    id: "p4-15",
    label: "uniforme",
    image: ART.uniforme,
    audio: AUDIO.uniforme,
    correct: false,
  },
  {
    id: "p4-16",
    label: "ojo",
    image: ART.ojo,
    audio: undefined,
    correct: true,
  },
];

export const PAGE_5_GRID: (MediaItem | { isHub: true })[] = [
  {
    id: "p5-iglu",
    label: "iglú",
    image: ART.iglu,
    audio: AUDIO.iglu,
    correct: false,
  },
  {
    id: "p5-oveja",
    label: "oveja",
    image: ART.oveja,
    audio: AUDIO.oveja,
    correct: true,
  },
  {
    id: "p5-ojo",
    label: "ojo",
    image: ART.ojo,
    audio: undefined,
    correct: true,
  },
  {
    id: "p5-oreja",
    label: "oreja",
    image: ART.oreja,
    audio: AUDIO.oreja,
    correct: true,
  },
  { isHub: true },
  {
    id: "p5-olla",
    label: "olla",
    image: ART.olla,
    audio: AUDIO.olla,
    correct: true,
  },
  {
    id: "p5-ola",
    label: "ola",
    image: ART.ola,
    audio: AUDIO.ola,
    correct: true,
    isExample: true,
  },
  {
    id: "p5-oso",
    label: "oso",
    image: ART.oso,
    audio: AUDIO.oso,
    correct: true,
  },
  {
    id: "p5-alas",
    label: "alas",
    image: ART.alas,
    audio: AUDIO.alas,
    correct: false,
  },
];

export const PAGE_20_GROUPS: Page20Group[] = [
  {
    id: "p20-ma",
    target: "ma",
    words: [
      { id: "ma-1", word: "mami", syllables: ["ma", "mi"], correctIndices: [0] },
      { id: "ma-2", word: "ama", syllables: ["a", "ma"], correctIndices: [1] },
      {
        id: "ma-3",
        word: "mamá",
        syllables: ["ma", "má"],
        correctIndices: [0],
        audio: AUDIO.mama,
      },
      {
        id: "ma-4",
        word: "mima",
        syllables: ["mi", "ma"],
        correctIndices: [1],
        audio: AUDIO.mima,
      },
      {
        id: "ma-5",
        word: "Coloma",
        syllables: ["Co", "lo", "ma"],
        correctIndices: [2],
      },
      {
        id: "ma-6",
        word: "Manolo",
        syllables: ["Ma", "no", "lo"],
        correctIndices: [0],
      },
    ],
  },
  {
    id: "p20-me",
    target: "me",
    words: [
      {
        id: "me-1",
        word: "media",
        syllables: ["me", "dia"],
        correctIndices: [0],
      },
      { id: "me-2", word: "Memo", syllables: ["Me", "mo"], correctIndices: [0] },
      {
        id: "me-3",
        word: "melón",
        syllables: ["me", "lón"],
        correctIndices: [0],
      },
      { id: "me-4", word: "mesa", syllables: ["me", "sa"], correctIndices: [0] },
      { id: "me-5", word: "meta", syllables: ["me", "ta"], correctIndices: [0] },
      {
        id: "me-6",
        word: "Meme",
        syllables: ["Me", "me"],
        correctIndices: [0, 1],
        audio: AUDIO.meme,
      },
    ],
  },
  {
    id: "p20-mi",
    target: "mi",
    words: [
      { id: "mi-1", word: "mío", syllables: ["mí", "o"], correctIndices: [0] },
      {
        id: "mi-2",
        word: "amigo",
        syllables: ["a", "mi", "go"],
        correctIndices: [1],
      },
      {
        id: "mi-3",
        word: "mima",
        syllables: ["mi", "ma"],
        correctIndices: [0],
        audio: AUDIO.mima,
      },
      { id: "mi-4", word: "mira", syllables: ["mi", "ra"], correctIndices: [0] },
      { id: "mi-5", word: "misa", syllables: ["mi", "sa"], correctIndices: [0] },
      { id: "mi-6", word: "Mimí", syllables: ["Mi", "mí"], correctIndices: [0] },
    ],
  },
  {
    id: "p20-mo",
    target: "mo",
    words: [
      {
        id: "mo-1",
        word: "amo",
        syllables: ["a", "mo"],
        correctIndices: [1],
        audio: AUDIO.amo,
      },
      { id: "mo-2", word: "Memo", syllables: ["Me", "mo"], correctIndices: [1] },
      {
        id: "mo-3",
        word: "mono",
        syllables: ["mo", "no"],
        correctIndices: [0],
        audio: AUDIO.mono,
      },
      { id: "mo-4", word: "como", syllables: ["co", "mo"], correctIndices: [1] },
      {
        id: "mo-5",
        word: "moneda",
        syllables: ["mo", "ne", "da"],
        correctIndices: [0],
      },
      { id: "mo-6", word: "moto", syllables: ["mo", "to"], correctIndices: [0] },
    ],
  },
  {
    id: "p20-mu",
    target: "mu",
    words: [
      { id: "mu-1", word: "mulo", syllables: ["mu", "lo"], correctIndices: [0] },
      {
        id: "mu-2",
        word: "muleta",
        syllables: ["mu", "le", "ta"],
        correctIndices: [0],
      },
      { id: "mu-3", word: "muro", syllables: ["mu", "ro"], correctIndices: [0] },
      { id: "mu-4", word: "mudo", syllables: ["mu", "do"], correctIndices: [0] },
      {
        id: "mu-5",
        word: "mujer",
        syllables: ["mu", "jer"],
        correctIndices: [0],
      },
      {
        id: "mu-6",
        word: "Mumi",
        syllables: ["Mu", "mi"],
        correctIndices: [0],
        audio: AUDIO.mumi,
      },
    ],
  },
];

export const PAGE_21_DATA = {
  syllableBar1: ["ma", "me", "mi", "mo", "mu"],
  syllableBar2: ["mu", "mo", "ma", "me", "mi"],
  wordGrid: [
    [
      { label: "mamá", audio: AUDIO.mama },
      { label: "mami" },
      { label: "Mimo" },
    ],
    [{ label: "mío" }, { label: "me" }, { label: "mímame" }],
    [{ label: "Meme", audio: AUDIO.meme }, { label: "ama" }, { label: "mía" }],
    [
      { label: "Mumi", audio: AUDIO.mumi },
      { label: "Memo" },
      { label: "mima", audio: AUDIO.mima },
    ],
    [{ label: "amo", audio: AUDIO.amo }, { label: "Mimí" }, { label: "ámame" }],
  ],
  sightWord: "y",
  sentences: [
    { id: "s1", num: 1, parts: [{ text: "Mi mamá me ama." }] },
    { id: "s2", num: 2, parts: [{ text: "Amo a mami. Mamá mía." }] },
    {
      id: "s3",
      num: 3,
      parts: [
        { text: "Mamá ama a Meme " },
        { text: "y", bold: true },
        { text: " a Mimí." },
      ],
    },
    { id: "s4", num: 4, parts: [{ text: "Memo ama a Mumi." }] },
    { id: "s5", num: 5, parts: [{ text: "Mamá mía ámame. Mímame a mí." }] },
    { id: "s6", num: 6, parts: [{ text: "Mi mamá me mima." }] },
  ],
};

export const PAGE_22_CARDS: Page22Card[] = [
  {
    id: "p22-1",
    word: "amo",
    prefix: "a",
    suffix: "",
    options: ["mo", "mu"],
    correct: "mo",
    audio: AUDIO.amo,
  },
  {
    id: "p22-2",
    word: "Memo",
    prefix: "Me",
    suffix: "",
    options: ["mo", "mu"],
    correct: "mo",
  },
  {
    id: "p22-3",
    word: "mamá",
    prefix: "ma",
    suffix: "",
    options: ["mi", "má"],
    correct: "má",
    audio: AUDIO.mama,
  },
  {
    id: "p22-4",
    word: "mima",
    prefix: "mi",
    suffix: "",
    options: ["ma", "mu"],
    correct: "ma",
    audio: AUDIO.mima,
  },
  {
    id: "p22-5",
    word: "Mumi",
    prefix: "",
    suffix: "mi",
    options: ["mi", "Mu"],
    correct: "Mu",
    audio: AUDIO.mumi,
  },
  {
    id: "p22-6",
    word: "mío",
    prefix: "",
    suffix: "o",
    options: ["mí", "mo"],
    correct: "mí",
  },
];
