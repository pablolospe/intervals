export type ActivityId =
  | "recognize"
  | "sing"
  | "rhythm"
  | "stats"
  | "learn-intervals"
  | "chords"
  | "learn-chords"
  | "scales"
  | "learn-scales"
  | "degrees"
  | "learn-degrees";

export interface ActivityInfo {
  title: string;
  subtitle: string;
  howItWorks: readonly string[];
  musicalSense: readonly string[];
  tip?: string;
}

/**
 * Explicación de la mecánica y el sentido musical de cada módulo.
 * Centralizado acá para poder revisar o ajustar los textos en un solo lugar.
 */
export const ACTIVITY_INFO: Record<ActivityId, ActivityInfo> = {
  recognize: {
    title: "Adivinar intervalos",
    subtitle: "Escuchá un intervalo sorpresa, reproducilo con tu voz y decí cuál es.",
    howItWorks: [
      "La app toca dos notas al azar: puede ir hacia arriba (ascendente) o hacia abajo (descendente).",
      "Cantá primero la nota raíz y después la segunda nota, sosteniendo cada una hasta completar el círculo.",
      "Al terminar de cantar, elegí la dirección y el nombre del intervalo. El puntaje depende de acertar el nombre y la dirección.",
      "Las canciones de referencia quedan ocultas hasta que respondés para no darte pistas antes de tiempo.",
    ],
    musicalSense: [
      "Reconocer intervalos de oído es la base para sacar melodías y acordes sin depender de una partitura ni de un instrumento.",
      "Pedirte que lo cantes antes de responder no es un paso extra: al producir el salto con tu propia voz confirmás que lo escuchaste en tu oído interno (audiación) en vez de adivinar por descarte.",
    ],
    tip: "Si dudás entre dos intervalos, tarareá el salto en tu cabeza e intentá engancharlo con el inicio de alguna canción conocida.",
  },
  sing: {
    title: "Cantar intervalos",
    subtitle: "Elegí un intervalo puntual y entrená tu afinación con la voz.",
    howItWorks: [
      "Elegí el intervalo que querés practicar y si querés cantarlo ascendente (↑) o descendente (↓).",
      "Escuchá la referencia, cantá la primera nota y después saltá a la segunda sosteniendo la afinación.",
      "El visor muestra en tiempo real qué tan cerca estás del objetivo en cents, y el mini piano te ubica visualmente el salto.",
      "Podés tocar cualquiera de las canciones mnémicas para escuchar el motivo y fijar cómo suena ese intervalo.",
    ],
    musicalSense: [
      "Entrenar un intervalo aislado te permite construir una memoria auditiva y muscular de esa distancia exacta, tanto hacia arriba como hacia abajo.",
      "Cuando podés cantar un intervalo afinado desde cualquier nota raíz, después te resulta mucho más fácil leer a primera vista, improvisar y afinar en grupo.",
    ],
    tip: "Empezá por los más estables (8va, 5ta justa, 4ta justa y 3ras) antes de pasar a 2das, 7mas y tritono.",
  },
  rhythm: {
    title: "Células rítmicas",
    subtitle: "Escuchá un compás de 4 pulsos y transcribí las figuras que sonaron.",
    howItWorks: [
      "Apretá «Escuchar ritmo»: vas a oír 4 clicks de cuenta previa y enseguida un compás de 4 tiempos.",
      "Armá «Tu compás» tocando en la paleta la célula rítmica que corresponde a cada tiempo. Podés repetir el audio las veces que necesites.",
      "Elegí entre subdivisión binaria (4/4, pulsos divididos en 2 y 4) o ternaria (12/8, pulsos divididos en 3), ajustá el tempo y activá o desactivá silencios y metrónomo.",
      "«Nuevo ritmo» salta a otro compás pero cuenta como error y corta la racha.",
    ],
    musicalSense: [
      "Los músicos no leen figuras sueltas nota por nota: leen bloques completos de un pulso (células rítmicas), igual que leés palabras enteras en vez de deletrear.",
      "Dictar por células entrena la memoria rítmica de corto plazo y te ayuda a escuchar con precisión dónde cae cada ataque respecto del pulso.",
    ],
    tip: "Mientras suena el compás, marcá el pulso con el pie o la mano y cantá cada tiempo en silencio antes de tocar la paleta.",
  },
  stats: {
    title: "Resultados",
    subtitle: "Tu progreso guardado en este dispositivo para detectar qué reforzar.",
    howItWorks: [
      "Las tarjetas superiores muestran el porcentaje de aciertos, totales y racha actual de cada módulo por separado.",
      "La lista «Por intervalo» combina tus intentos de Adivinar y Cantar, ordenados de menor a mayor porcentaje.",
      "Todo se guarda de forma local en tu navegador (sin cuenta ni servidor), así que el progreso pertenece a este dispositivo.",
    ],
    musicalSense: [
      "El progreso en audioperceptiva mejora mucho más rápido cuando dedicás tiempo a los intervalos que te generan confusión en lugar de repetir los que ya dominás.",
      "Por eso los intervalos con menor porcentaje aparecen arriba: usá esa lista como guía para elegir qué practicar en «Cantar intervalos».",
    ],
  },
  "learn-intervals": {
    title: "Biblioteca de intervalos",
    subtitle: "Explorá los 12 intervalos, sus canciones de referencia y sus personajes sin puntaje ni apuro.",
    howItWorks: [
      "Cambiá entre ascendente (↑) y descendente (↓) para ver cómo cambia la sensación y las canciones de referencia.",
      "Tocá cualquier tarjeta para escuchar el intervalo, verlo marcado en el piano y conocer el personaje asociado.",
      "Tocá el título de cualquier canción para escuchar su motivo, o tocá las teclas del piano libremente.",
    ],
    musicalSense: [
      "Asociar cada intervalo con el inicio de una canción que ya conocés (asociación mnémica) te permite reconocer y cantar saltos con precisión sin depender de oído absoluto.",
      "Comparar el mismo intervalo hacia arriba y hacia abajo ayuda a evitar una confusión muy común: una 5ta justa subiendo suena muy distinta a una 5ta justa bajando.",
    ],
    tip: "Cuando termines de escuchar uno que te cuesta, usá el botón «Practicar este intervalo» para pasar directo a Cantar intervalos.",
  },
  chords: {
    title: "Acordes tríadas",
    subtitle: "Escuchá un acorde de 3 notas y reconocé si es Mayor, menor, Disminuido o Aumentado.",
    howItWorks: [
      "Apretá «Escuchar acorde» para oír una tríada en bloque desde una raíz al azar.",
      "Podés tocar «Arpegiar» las veces que quieras: es una ayuda libre para escuchar las 3 notas separadas sin perder racha.",
      "Alcanzá 10 aciertos seguidos para desbloquear el siguiente nivel, o activá y desactivá tipos de acorde con los chips de arriba.",
      "Si fallás, podés comparar tu respuesta contra el acorde correcto y verlo marcado en el piano.",
    ],
    musicalSense: [
      "Una tríada son dos terceras apiladas. Cambiar apenas un semitono en la 3ra o en la 5ta transforma por completo el color emocional del acorde.",
      "Reconocer la cualidad de un acorde de oído te permite sacar progresiones de canciones mucho más rápido y entender qué está pasando armónicamente.",
    ],
    tip: "Si dudás entre menor y disminuido, escuchá la nota más aguda (la 5ta): en el disminuido se siente apretada y pide resolver.",
  },
  "learn-chords": {
    title: "Aprender acordes",
    subtitle: "Explorá cómo se construyen las 4 tríadas, escuchalas en bloque o arpegiadas y comparalas.",
    howItWorks: [
      "Tocá cualquiera de las 4 tarjetas (Mayor, menor, Disminuido, Aumentado) para escucharla y ver sus intervalos.",
      "Cambiá la nota raíz para comprobar que el color de cada tríada se mantiene desde cualquier altura.",
      "Usá «Comparar Mayor vs menor» para notar cómo cambia el carácter moviendo solo una tecla.",
    ],
    musicalSense: [
      "Entender las tríadas como bloques de terceras (+4/+3, +3/+4, +3/+3, +4/+4) conecta el oído con el teclado y hace que armar cualquier acorde sea mecánico.",
    ],
  },
  scales: {
    title: "Escalas en el piano",
    subtitle: "Te nombramos una escala y vos tocás sus 8 notas en orden en el teclado.",
    howItWorks: [
      "La primera nota (la tónica) ya viene marcada; tocá las 7 notas siguientes en orden ascendente.",
      "Al comprobar, si hay un error te mostramos exactamente qué paso del patrón (T o S) se rompió y qué nota correspondía.",
      "Podés activar o desactivar las ayudas «Patrón T/S» y «Nombres» en las teclas cuando quieras exigirte más.",
      "Alcanzá 5 escalas seguidas para desbloquear el siguiente nivel (hasta escalas menores).",
    ],
    musicalSense: [
      "Una escala no es una lista para memorizar de memoria: es un patrón fijo de tonos y semitonos que se aplica desde cualquier tónica.",
      "Armarlas en el piano te ayuda a internalizar las alteraciones (sostenidos y bemoles) y a ubicar tonalidades rápido al tocar o improvisar.",
    ],
    tip: "Recordá que en una escala diatónica cada nombre de nota aparece una sola vez (en Re mayor es Fa♯, no Sol♭).",
  },
  "learn-scales": {
    title: "Aprender escalas",
    subtitle: "Explorá el patrón de tonos y semitonos de cada escala y escuchala desde cualquier tónica.",
    howItWorks: [
      "Elegí entre Mayor, Menor natural, Menor armónica y Menor melódica para ver su fórmula de pasos.",
      "Cambiá la tónica para observar cómo el patrón empuja a usar sostenidos o bemoles.",
      "Tocá «Escuchar escala» o cualquier tecla del piano para oírla.",
    ],
    musicalSense: [
      "Comparar la menor natural con la menor armónica hace evidente el salto de tono y medio (T+S) característico del 7mo grado sensible.",
    ],
  },
  degrees: {
    title: "Grados I · IV · V",
    subtitle: "Escuchá una secuencia de acordes en una tonalidad y reconocé si son I, IV o V.",
    howItWorks: [
      "Antes de cada secuencia suena una cadencia corta (I – IV – V – I) para fijar la tonalidad en tu oído.",
      "Completá cada casillero eligiendo I (casa), IV (paseo) o V (tensión). Podés repetir o volver a oír la cadencia cuando quieras.",
      "En los niveles 1 a 3 son 4 acordes (1 por compás); en el Nivel 4 son 6 acordes en 2 compases con ritmo negra · negra · blanca (×2).",
      "Si fallás, podés comparar tu secuencia contra la correcta.",
    ],
    musicalSense: [
      "Sin contexto tonal, I, IV y V son simplemente tres acordes mayores iguales. Lo que cambia es su función: reposo (I), apertura (IV) y tensión que pide resolver (V).",
      "Entrenar oído funcional te permite sacar canciones enteras de oído y transportarlas a cualquier tonalidad.",
    ],
    tip: "Prestá atención al bajo: el salto de I a IV sube una 4ta justa y el de I a V sube una 5ta justa.",
  },
  "learn-degrees": {
    title: "Aprender grados I · IV · V",
    subtitle: "Escuchá el rol funcional de la tónica (I), subdominante (IV) y dominante (V) en distintas tonalidades.",
    howItWorks: [
      "Elegí una tonalidad (Do, Sol, Fa o Re mayor) y tocá la cadencia I–IV–V–I para fijar el centro tonal.",
      "Tocá cada grado por separado para sentir su estabilidad o tensión.",
      "Probá las progresiones de ejemplo (incluyendo el ritmo negra · negra · blanca ×2 del Nivel 4).",
    ],
    musicalSense: [
      "Miles de canciones populares, rock, folk y blues se construyen sobre I, IV y V. Escuchar su relación funcional es el primer paso del oído armónico.",
    ],
  },
};
