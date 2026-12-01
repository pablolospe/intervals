import type { SequenceNote } from "./synth-engine";

export type Direction = "asc" | "desc";

export interface MotifNote {
  /** Semitones relative to the motif's first note (the exercise root), or `null` for a rest. */
  offset: number | null;
  /** Duration in beats. */
  beats: number;
}

export interface ReferenceSong {
  title: string;
  artist?: string;
  /** Playback tempo in BPM (defaults to 100). */
  bpm?: number;
  /** Short instrumental motif; first note is the interval's root. */
  motif: MotifNote[];
}

/** A directed interval: one quality (`base`) sung up or down. */
export interface IntervalDef {
  /** `${base}-${direction}`, e.g. "m3-desc". */
  id: string;
  base: string;
  name: { es: string; en: string };
  semitones: number;
  direction: Direction;
  /** Primary song (first of songs). */
  song: ReferenceSong;
  /** Multiple song options for this interval. */
  songs: ReferenceSong[];
}

/** An interval quality with multiple mnemonic songs per direction. */
export interface BaseInterval {
  id: string;
  name: { es: string; en: string };
  semitones: number;
  songs: Record<Direction, ReferenceSong[]>;
}

const n = (offset: number, beats = 1): MotifNote => ({ offset, beats });
const r = (beats: number): MotifNote => ({ offset: null, beats });

export const BASE_INTERVALS: readonly BaseInterval[] = [
  {
    id: "m2",
    name: { es: "2da menor", en: "Minor 2nd" },
    semitones: 1,
    songs: {
      asc: [
        {
          title: "Tiburón (Jaws)",
          artist: "John Williams",
          motif: [n(0, 0.75), n(1, 0.75), n(0, 0.5), n(1, 0.5), n(0, 0.35), n(1, 0.35), n(0, 0.2), n(1, 0.5)],
        },
        {
          title: "La Pantera Rosa",
          artist: "Henry Mancini",
          motif: [n(0, 0.5), n(1, 1), n(0, 0.5), n(1, 1), n(0, 0.5), n(1, 0.5), n(2, 0.5), n(3, 1.5)],
        },
      ],
      desc: [
        {
          title: "Para Elisa",
          artist: "Beethoven",
          motif: [n(0, 0.5), n(-1, 0.5), n(0, 0.5), n(-1, 0.5), n(0, 0.5), n(-5, 0.5), n(-2, 0.5), n(-4, 0.5), n(-7, 1.5)],
        },
        {
          title: "Fly Me to the Moon",
          artist: "Frank Sinatra",
          motif: [n(0, 1), n(-1, 1), n(-3, 0.5), n(-5, 0.5), n(-7, 2)],
        },
      ],
    },
  },
  {
    id: "M2",
    name: { es: "2da mayor", en: "Major 2nd" },
    semitones: 2,
    songs: {
      asc: [
        {
          title: "Cumpleaños feliz",
          motif: [n(0, 0.75), n(0, 0.25), n(2), n(0), n(5), n(4, 2)],
        },
        {
          title: "Martinillo (Frère Jacques)",
          motif: [n(0, 1), n(2, 1), n(4, 1), n(0, 1)],
        },
      ],
      desc: [
        {
          title: "Yesterday",
          artist: "The Beatles",
          bpm: 60,
          motif: [n(0, 0.5), n(-2, 0.25), n(-2, 3.25)],
        },
        {
          title: "Mary Had a Little Lamb",
          motif: [n(0, 0.75), n(-2, 0.25), n(-4, 0.5), n(-2, 0.5), n(0, 0.5), n(0, 0.5), n(0, 1)],
        },
      ],
    },
  },
  {
    id: "m3",
    name: { es: "3ra menor", en: "Minor 3rd" },
    semitones: 3,
    songs: {
      asc: [
        {
          title: "Smoke on the Water",
          artist: "Deep Purple",
          motif: [n(0, 1), n(3, 1), n(5, 1.5), n(0, 1), n(3, 1), n(6, 0.5), n(5, 1.5)],
        },
        {
          title: "Greensleeves",
          motif: [n(0, 1), n(3, 2), n(5, 1), n(7, 1.5), n(8, 0.5), n(7, 1), n(5, 2)],
        },
        {
          title: "Arrullo (Canción de cuna)",
          artist: "Brahms",
          motif: [n(0, 0.75), n(0, 0.25), n(3, 2), n(0, 0.75), n(0, 0.25), n(3, 2)],
        },
      ],
      desc: [
        {
          title: "Hey Jude",
          artist: "The Beatles",
          bpm: 76,
          motif: [n(0, 1), n(-3, 2.5), n(-3, 0.5), n(0, 0.5), n(2, 0.5), n(-5, 2)],
        },
        {
          title: "Te quiero yo (Barney)",
          motif: [n(0, 0.5), n(0, 1), n(-3, 1), n(0, 1)],
        },
      ],
    },
  },
  {
    id: "M3",
    name: { es: "3ra mayor", en: "Major 3rd" },
    semitones: 4,
    songs: {
      asc: [
        {
          title: "When the Saints Go Marching In",
          artist: "Louis Armstrong",
          motif: [n(0), n(4), n(5), n(7, 2), n(0), n(4), n(5), n(7, 2)],
        },
        {
          title: "Kumbaya",
          motif: [n(0, 1), n(4, 1), n(7, 1.5), n(7, 0.5), n(7, 4)],
        },
      ],
      desc: [
        {
          title: "5ta Sinfonía",
          artist: "Beethoven",
          motif: [n(0, 0.5), n(0, 0.5), n(0, 0.5), n(-4, 2), n(-2, 0.5), n(-2, 0.5), n(-2, 0.5), n(-5, 2)],
        },
        {
          title: "Swing Low, Sweet Chariot",
          motif: [n(0, 1.5), n(-4, 1.5), n(0, 1), n(-4, 2)],
        },
        {
          title: "Águas de Março",
          artist: "Tom Jobim",
          // "É pau, é pe-dra, é o fim do ca-mi-nho" (3ra mayor desc: 0 -> -4)
          motif: [n(0, 0.5), n(-4, 1), n(0, 0.5), n(-4, 0.5), n(-4, 1), n(0, 0.5), n(0, 0.5), n(-2, 0.5), n(-4, 0.5), n(-5, 0.5), n(-7, 1.5)],
        },
      ],
    },
  },
  {
    id: "P4",
    name: { es: "4ta justa", en: "Perfect 4th" },
    semitones: 5,
    songs: {
      asc: [
        {
          title: "Bridal Chorus (Here Comes the Bride)",
          artist: "Wagner",
          // negra (1), corchea con punto (0.75), semicorchea (0.25), blanca (2) × 2
          motif: [n(0, 1), n(5, 0.75), n(5, 0.25), n(5, 2), n(0, 1), n(7, 0.75), n(4, 0.25), n(5, 2)],
        },
        {
          title: "Arroz con leche",
          // Sol(0.5) | Do(1) Mi(1) Do(1) | Do(0.5) Sol(0.5) Do(1) Do(0.5) Mi(0.5) | Re(1.5)
          motif: [
            n(0, 0.5), n(5, 1), n(9, 1), n(5, 1), n(5, 0.5), n(0, 0.5),
            n(5, 1), n(5, 0.5), n(9, 0.5), n(7, 1.5),
          ],
        },
      ],
      desc: [
        {
          title: "Pequeña serenata nocturna",
          artist: "Mozart",
          bpm: 130,
          motif: [n(0, 1.5), n(-5, 0.5), n(0, 1.5), n(-5, 0.5), n(0, 0.5), n(-5, 0.5), n(0, 0.5), n(4, 0.5), n(7, 1)],
        },
        {
          title: "Born Free",
          artist: "John Barry",
          motif: [n(0, 2), n(-5, 2)],
        },
      ],
    },
  },
  {
    id: "TT",
    name: { es: "Tritono", en: "Tritone" },
    semitones: 6,
    songs: {
      asc: [
        {
          title: "The Simpsons",
          artist: "Danny Elfman",
          motif: [n(0, 1.5), n(6, 2), n(7, 3)],
        },
        {
          title: "Maria (West Side Story)",
          artist: "Leonard Bernstein",
          motif: [n(0, 1.5), n(6, 2), n(7, 2.5)],
        },
      ],
      desc: [
        {
          title: "Even Flow",
          artist: "Pearl Jam",
          motif: [n(0, 2), n(-6, 2)],
        },
        {
          title: "Black Sabbath",
          artist: "Black Sabbath",
          motif: [n(0, 2), n(-6, 4)],
        },
      ],
    },
  },
  {
    id: "P5",
    name: { es: "5ta justa", en: "Perfect 5th" },
    semitones: 7,
    songs: {
      asc: [
        {
          title: "Star Wars (Main Theme)",
          artist: "John Williams",
          motif: [n(0, 2), n(7, 2), n(5, 0.33), n(4, 0.33), n(2, 0.34), n(12, 2), n(7, 1)],
        },
        {
          title: "Estrellita (Twinkle Twinkle)",
          motif: [n(0, 1), n(0, 1), n(7, 1), n(7, 1), n(9, 1), n(9, 1), n(7, 2)],
        },
      ],
      desc: [
        {
          title: "Los Picapiedras",
          motif: [n(0, 1), n(-7, 1.5), n(5, 1), n(2, 0.5), n(0, 1), n(-7, 1.5)],
        },
        {
          title: "Game of Thrones",
          artist: "Ramin Djawadi",
          motif: [n(0, 2), n(-7, 2), n(-3, 0.5), n(-2, 0.5), n(0, 2)],
        },
      ],
    },
  },
  {
    id: "m6",
    name: { es: "6ta menor", en: "Minor 6th" },
    semitones: 8,
    songs: {
      asc: [
        {
          title: "In My Life (intro)",
          artist: "The Beatles",
          // mi - do (agudo), mi fa sol si (6ta menor asc: 0 -> +8)
          motif: [n(0, 1), n(8, 1), n(0, 0.5), n(1, 0.5), n(3, 0.5), n(7, 2)],
        },
        {
          title: "The Entertainer",
          artist: "Scott Joplin",
          motif: [n(0, 0.5), n(8, 1), n(0, 0.5), n(8, 1), n(0, 0.5), n(8, 2)],
        },
        // {
        //   title: "Conquest of Paradise",
        //   artist: "Vangelis",
        //   motif: [n(0, 1.5), n(8, 2), n(7, 2)],
        // },
      ],
      desc: [
        {
          title: "Chega de Saudade",
          artist: "Tom Jobim",
          bpm: 72,
          // do(1), mi(1), la(1), silencio(0.25), do(0.5), si(1.25), fa#(1)
          motif: [n(0, 1), n(-8, 1), n(-3, 1), r(0.25), n(0, 0.5), n(-1, 1.25), n(-6, 1)],
        },
        {
          title: "Love Story (Where Do I Begin)",
          artist: "Francis Lai",
          bpm: 70,
          motif: [n(0, 0.5), n(-8, 0.5), n(-8, 0.5), n(0, 0.5), n(0, 2)],
        },
      ],
    },
  },
  {
    id: "M6",
    name: { es: "6ta mayor", en: "Major 6th" },
    semitones: 9,
    songs: {
      asc: [
        {
          title: "El día que me quieras",
          artist: "Carlos Gardel",
          // do la la la sol sib la — "El-dí-a-que-me-quie-ras"
          motif: [n(0, 0.75), n(9, 1.25), n(9, 0.5), n(9, 0.5), n(7, 0.5), n(10, 1.25), n(9, 2)],
        },
        {
          title: "My Way",
          artist: "Frank Sinatra",
          bpm: 76,
          // sol(1), mi(2.5), re(0.5), mi(0.5), re(0.5), mi(3) — "And now, the end is near"
          motif: [n(0, 1), n(9, 2.5), n(7, 0.5), n(9, 0.5), n(7, 0.5), n(9, 3)],
        },
      ],
      desc: [
        {
          title: "No Surprises",
          artist: "Radiohead",
          // siii reeee, re | si si la sol | siiiii doooo (do grave)
          motif: [n(0, 2), n(-9, 1.5), n(-9, 0.5), n(0, 0.5), n(0, 1), n(-2, 1), n(-4, 1.5), n(0, 2), n(-11, 1.5)],
        },
        {
          title: "Nobody Knows the Trouble I've Seen",
          bpm: 76,
          // mi(0.5), sol(1), la(0.5), do(2) — "No-bo-dy knows"
          motif: [n(0, 0.5), n(-9, 1), n(-7, 0.5), n(-4, 2)],
        },
      ],
    },
  },
  {
    id: "m7",
    name: { es: "7ma menor", en: "Minor 7th" },
    semitones: 10,
    songs: {
      asc: [
        {
          title: "The Winner Takes It All",
          artist: "ABBA",
          // do do sib sib la laaaa
          motif: [n(0, 0.75), n(0, 0.75), n(10, 0.75), n(10, 0.75), n(9, 0.75), n(9, 2)],
        },
        {
          title: "Somewhere (West Side Story)",
          artist: "Leonard Bernstein",
          motif: [n(0, 1.5), n(10, 1.5), n(9, 0.75), n(7, 0.75), n(5, 2)],
        },
      ],
      desc: [
        {
          title: "An American in Paris",
          artist: "George Gershwin",
          motif: [
            n(0, 0.5), n(-10, 0.5), n(-8, 1.5),
            n(0, 0.5), n(-10, 0.5), n(-8, 1.5),
            n(0, 0.5), n(-10, 0.5), n(-8, 0.5), n(2, 0.5), n(0, 0.5), n(-10, 0.5), n(-8, 1.5),
          ],
        },
        {
          title: "Watermelon Man",
          artist: "Herbie Hancock",
          motif: [n(0, 1), n(-10, 2)],
        },
        {
          title: "Blanca Navidad (White Christmas)",
          artist: "Irving Berlin",
          motif: [n(0, 1.5), n(-10, 2), n(-8, 1), n(-10, 2)],
        },
      ],
    },
  },
  {
    id: "M7",
    name: { es: "7ma mayor", en: "Major 7th" },
    semitones: 11,
    songs: {
      asc: [
        {
          title: "Take On Me",
          artist: "a-ha",
          motif: [n(0, 4), n(11, 4), n(12, 4)],
        },
        {
          title: "Superman (Love Theme)",
          artist: "John Williams",
          motif: [n(0, 1.5), n(11, 2), n(9, 1), n(11, 2)],
        },
      ],
      desc: [
        {
          title: "I Love You",
          artist: "Cole Porter",
          // Do(negra) - Do(blanca) - Reb(grave, blanca)
          motif: [n(0, 1), n(0, 2), n(-11, 2)],
        },
        {
          title: "Have Yourself a Merry Little Christmas",
          motif: [n(0, 1.5), n(-11, 2), n(-9, 1), n(-7, 2)],
        },
      ],
    },
  },
  {
    id: "P8",
    name: { es: "8va justa", en: "Perfect octave" },
    semitones: 12,
    songs: {
      asc: [
        {
          title: "Somewhere Over the Rainbow",
          artist: "Judy Garland",
          motif: [n(0, 1.5), n(12, 1.5), n(11, 1), n(7, 0.5), n(9, 0.5), n(11, 1), n(12, 2)],
        },
        {
          title: "Singin' in the Rain",
          artist: "Gene Kelly",
          bpm: 116,
          // Swing (2/3 + 1/3): negra(1) | blanca+corchea(2.67), corchea(0.33), corchea(0.67), corchea(0.33) | blanca(2)
          motif: [n(0, 1), n(12, 2.67), n(9, 0.33), n(7, 0.67), n(5, 0.33), n(2, 2)],
        },
      ],
      desc: [
        {
          title: "Todos los días un poco",
          artist: "León Gieco",
          // sol(agudo) sol(grave), do(central), sol(agudo) || mi la do
          motif: [n(0, 1), n(-12, 1), n(-7, 1), n(0, 1.5), n(-3, 0.5), n(-10, 1), n(-7, 2)],
        },
        {
          title: "Doogie Howser, M.D.",
          artist: "Mike Post",
          motif: [n(0, 1), n(-12, 2), n(-10, 1), n(-12, 2)],
        },
        {
          title: "Willow Weep for Me",
          artist: "Ann Ronell",
          motif: [n(0, 1), n(-12, 3)],
        },
      ],
    },
  },
];

export const DIRECTIONS: readonly Direction[] = ["asc", "desc"];

export const directedId = (base: string, direction: Direction) => `${base}-${direction}`;

/** Every base interval in both directions (24 entries). */
export const INTERVALS: readonly IntervalDef[] = BASE_INTERVALS.flatMap((b) =>
  DIRECTIONS.map((direction) => {
    const songList = b.songs[direction];
    return {
      id: directedId(b.id, direction),
      base: b.id,
      name: b.name,
      semitones: b.semitones,
      direction,
      song: songList[0],
      songs: songList,
    };
  }),
);

export function getInterval(id: string): IntervalDef {
  const def = INTERVALS.find((i) => i.id === id);
  if (!def) throw new Error(`Unknown interval: ${id}`);
  return def;
}

/** Signed semitone distance from root to target (negative when descending). */
export function signedSemitones(def: IntervalDef): number {
  return def.direction === "asc" ? def.semitones : -def.semitones;
}

/** Root + target as two sequential notes. */
export function intervalNotes(def: IntervalDef, rootMidi: number, beats = 1.5): SequenceNote[] {
  return [
    { midi: rootMidi, beats },
    { midi: rootMidi + signedSemitones(def), beats },
  ];
}

/** Song motif transposed so its first note is `rootMidi`. */
export function motifNotes(def: IntervalDef, rootMidi: number, songIndex = 0): SequenceNote[] {
  const song = def.songs[songIndex] ?? def.song;
  return song.motif.map((m) => ({ midi: m.offset === null ? null : rootMidi + m.offset, beats: m.beats }));
}

/**
 * Random root such that both interval notes stay inside [low, high] (MIDI),
 * a comfortable range for most voices (default A2..A4).
 */
export function pickRoot(def: IntervalDef, rand: () => number = Math.random, low = 45, high = 69): number {
  const d = signedSemitones(def);
  const min = Math.max(low, low - d);
  const max = Math.min(high, high - d);
  return min + Math.floor(rand() * (max - min + 1));
}
