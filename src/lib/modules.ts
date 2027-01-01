export const MODULES = [
  { id: "sing", href: "/intervalos/cantar", title: "Cantar intervalos", desc: "Elegí un intervalo, apoyate en canciones de referencia y entrená con tu voz.", color: "#f4726f", cta: "Comenzar" },
  { id: "recognize", href: "/intervalos/adivinar", title: "Adivinar intervalos", desc: "Escuchá un intervalo sorpresa, cantalo y adiviná cuál es con canciones de referencia.", color: "#14d6cc", cta: "Comenzar" },
  { id: "rhythm", href: "/ritmo", title: "Células rítmicas", desc: "Escuchá un compás y adiviná las 4 células rítmicas que sonaron.", color: "#ffcf3f", cta: "Comenzar" },
  { id: "chords", href: "/acordes", title: "Acordes tríadas", desc: "Distinguí de oído acordes mayores, menores, disminuidos y aumentados.", color: "#ff8a3d", cta: "Comenzar" },
  { id: "scales", href: "/escalas", title: "Escalas en el piano", desc: "Armá escalas mayores y menores marcando sus notas en el teclado.", color: "#4f9dff", cta: "Comenzar" },
  { id: "degrees", href: "/grados", title: "Grados I · IV · V", desc: "Reconocé de oído las funciones armónicas dentro de una tonalidad.", color: "#f06cc0", cta: "Comenzar" },
  { id: "stats", href: "/resultados", title: "Resultados", desc: "Mirá tu progreso y en qué intervalos te cuesta más.", color: "#a78bfa", cta: "Ver resultados" },
] as const;

export const LEARN_MODULES = [
  {
    id: "learn-intervals",
    href: "/aprender/intervalos",
    title: "Biblioteca de intervalos",
    desc: "Escuchá los 12 intervalos, sus personajes y las 51 canciones de referencia, sin puntaje ni apuro.",
    color: "#38bdf8",
    cta: "Explorar",
  },
  {
    id: "learn-chords",
    href: "/aprender/acordes",
    title: "Acordes tríadas",
    desc: "Escuchá cómo se forman Mayor, menor, Disminuido y Aumentado en el piano y comparalos.",
    color: "#38bdf8",
    cta: "Explorar",
  },
  {
    id: "learn-scales",
    href: "/aprender/escalas",
    title: "Escalas",
    desc: "Entendé el patrón de tonos y semitonos (T · T · S · T · T · T · S) y escuchalo desde cualquier tónica.",
    color: "#38bdf8",
    cta: "Explorar",
  },
  {
    id: "learn-degrees",
    href: "/aprender/grados",
    title: "Grados I · IV · V",
    desc: "Escuchá el rol de casa (I), paseo (IV) y tensión (V) en distintas tonalidades y progresiones.",
    color: "#38bdf8",
    cta: "Explorar",
  },
] as const;
