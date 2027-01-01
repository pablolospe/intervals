# BurpEars: plan para 3 actividades nuevas + Aprender / Practicar

> [!NOTE]
> Plan de producto y diseño con decisiones cerradas, listo para pasar a implementación por fases. Los textos, colores y niveles se pueden iterar sobre la marcha.

---

## 0. Mapa general

```mermaid
flowchart TD
    HOME["Home BurpEars"] --> APR["APRENDER<br/>fichas sin puntaje"]
    HOME --> PRA["PRACTICAR<br/>juegos con puntaje"]
    HOME --> RES["Resultados"]

    APR --> A1["Intervalos<br/>caras + canciones"]
    APR --> A2["Acordes"]
    APR --> A3["Escalas"]
    APR --> A4["Grados I IV V"]

    PRA --> P1["Cantar intervalos"]
    PRA --> P2["Adivinar intervalos"]
    PRA --> P3["Células rítmicas"]
    PRA --> P4["NUEVO: Acordes tríadas"]
    PRA --> P5["NUEVO: Escalas en el piano"]
    PRA --> P6["NUEVO: Grados I IV V"]

    P4 -. "Repasar" .-> A2
    P5 -. "Repasar" .-> A3
    P6 -. "Repasar" .-> A4
    P1 -. "Repasar" .-> A1
    P2 -. "Repasar" .-> A1
```

**Idea central:** cada tema tiene dos caras.

| | 📖 **Aprender** | 🎯 **Practicar** |
|---|---|---|
| Para qué | Entender y escuchar con calma | Medirte y mejorar |
| Puntaje | No | Sí (aciertos, racha, nivel) |
| Respuesta visible | Siempre | Solo después de responder |
| Se puede tocar todo | Sí, libre | Solo lo que pide el ejercicio |
| Sin conexión | Sí (contenido estático) | Sí |

---

## 1. Cómo plantear Aprender / Practicar

Hay tres formas posibles. Recomiendo la **C**.

| Opción | Cómo se ve | A favor | En contra |
|---|---|---|---|
| **A.** Pestañas dentro de cada actividad (`Aprender · Practicar`) | Un switch arriba de cada juego | Todo en un lugar | Los entrenadores ya llenan la pantalla del celu; sumar pestañas los aprieta más |
| **B.** Una sola sección "Aprender" aparte | Menú: Aprender / Practicar / Resultados | Simple, clara | Desde el juego no hay camino directo a la teoría |
| **C. Híbrido (recomendada)** | Sección "Aprender" propia **+** botón "📖 Repasar" en cada juego que lleva a su ficha | Juegos limpios, teoría a un toque, el contenido se escribe una sola vez | Dos rutas por tema (más páginas) |

### Por qué la C

- Los entrenadores actuales ya tienen el espacio justo en mobile: no conviene meter pestañas.
- Las fichas de Aprender son **páginas estáticas**: se precachean para usar sin conexión, cargan rápido y se pueden compartir por enlace (suma para el portfolio y para LinkedIn).
- El botón `(i)` que ya existe explica **cómo se juega**. "Repasar" lleva a **la teoría y los ejemplos**. No se pisan.

### Cómo queda el Home

```text
┌─────────────────────────────────────────────┐
│  PRACTICAR                          (scroll →)│
│  [Cantar] [Adivinar] [Ritmo] [Acordes] ...  │
├─────────────────────────────────────────────┤
│  APRENDER                           (scroll →)│
│  [Intervalos] [Acordes] [Escalas] [Grados]  │
├─────────────────────────────────────────────┤
│  [Resultados]                               │
└─────────────────────────────────────────────┘
```

Menú lateral / hamburguesa agrupado:

```text
Inicio
── Practicar ──
  Cantar intervalos
  Adivinar intervalos
  Células rítmicas
  Acordes            ← nuevo
  Escalas            ← nuevo
  Grados             ← nuevo
── Aprender ──
  Intervalos         ← nuevo (biblioteca con caras)
  Acordes · Escalas · Grados
Resultados
```

> [!IMPORTANT]
> **Regla antiespoiler:** la ficha de Intervalos muestra canciones y caras libremente, pero el juego **Adivinar** sigue ocultándolas hasta que respondés. El botón "Repasar" dentro de Adivinar aparece **solo en el cartel de resultado**, nunca durante el ejercicio.

---

## 2. Biblioteca de intervalos (Aprender → Intervalos)

Es lo que pediste: un lugar para mirar y escuchar, sin práctica. Reusa el contenido que ya está cargado (51 canciones + 22 personajes).

### Wireframe (celular)

```text
┌──────────────────────────────┐
│ aprender · intervalos    (i) │
│ [ ↑ Ascendente | ↓ Desc. ]   │
├──────────────────────────────┤
│ ┌────────┐ ┌────────┐        │
│ │  😀📷  │ │  😀📷  │        │
│ │2da men.│ │2da may.│        │
│ │1 semit.│ │2 semit.│        │
│ └────────┘ └────────┘        │
│ ┌────────┐ ┌────────┐  ...   │
└──────────────────────────────┘
        toca una tarjeta ↓
┌──────────────────────────────┐
│  [foto circular]  5ta justa ↑│
│  Luke Skywalker · Star Wars  │
│  7 semitonos                 │
│  ▶ Escuchar el intervalo     │
│  ┌─┬█┬─┬█┬─┬─┬█┬─┬█┬─┬█┬─┐   │
│  │1│ │ │ │ │ │ │2│ │ │ │ │   │  ← mini piano marca el salto
│  ♫ Star Wars   ♫ Estrellita  │  ← tocar = suena el motivo
└──────────────────────────────┘
```

**Qué se reutiliza:** `intervals-catalog.ts` (canciones y motivos), `mascot.tsx` (caras), `MiniPiano` y `SynthEngine`.

**Cuidado técnico:** hoy `playReference` vive en el hook del entrenador y está bloqueado en Adivinar (antiespoiler). La biblioteca necesita su propio reproductor simple, separado del estado del juego.

---

## 3. Actividad 1: Acordes tríadas

### 3.1 La teoría en un dibujo

Una tríada son **3 notas apiladas de a terceras**. Lo único que cambia entre los 4 tipos es **el tamaño de cada tercera**.

```text
                 abajo → medio    medio → arriba    Total (raíz a 5ta)
 Mayor      😀     3ra MAYOR (4)     3ra menor (3)      7  (5ta justa)
 menor      😢     3ra menor (3)     3ra MAYOR (4)      7  (5ta justa)
 Disminuido 😱     3ra menor (3)     3ra menor (3)      6  (5ta disminuida)
 Aumentado  🌀     3ra MAYOR (4)     3ra MAYOR (4)      8  (5ta aumentada)
```

Ejemplo sobre Do:

| Tipo | Notas | En el piano (semitonos desde Do) |
|---|---|---|
| Do mayor | Do · Mi · Sol | 0 · 4 · 7 |
| Do menor | Do · Mi♭ · Sol | 0 · 3 · 7 |
| Do disminuido | Do · Mi♭ · Sol♭ | 0 · 3 · 6 |
| Do aumentado | Do · Mi · Sol♯ | 0 · 4 · 8 |

```mermaid
flowchart LR
    R["Raíz"] -->|"+4"| M3["3ra mayor"]
    R -->|"+3"| m3["3ra menor"]
    M3 -->|"+3"| MAY["MAYOR 😀"]
    M3 -->|"+4"| AUM["AUMENTADO 🌀"]
    m3 -->|"+4"| MEN["menor 😢"]
    m3 -->|"+3"| DIS["DISMINUIDO 😱"]
```

### 3.2 Cómo suena cada uno (ganchos para recordar)

| Tipo | Sensación | Gancho |
|---|---|---|
| Mayor | Luminoso, estable, "resuelto" | Final feliz de película |
| menor | Melancólico, íntimo | Escena triste |
| Disminuido | Tenso, inestable, pide moverse | Música de suspenso, cine mudo cuando aparece el villano |
| Aumentado | Flotante, raro, sin piso | Flashback o sueño. Ejemplo conocido: el acorde del comienzo de *Oh! Darling* (The Beatles) |

> [!TIP]
> Igual que con los intervalos, se pueden sumar caras o emojis por tipo de acorde para el cartel de resultado. Es barato y mantiene la identidad de la app.

### 3.3 Modo Aprender

- Cuatro tarjetas grandes (Mayor / menor / Dism. / Aum.).
- Al tocar una:
  1. Suena **arpegiado** (nota por nota) y después **en bloque**.
  2. El piano ilumina las 3 teclas y muestra los saltos `+4 +3`.
  3. Botón "Cambiar raíz" para escuchar el mismo tipo desde otra nota.
- Comparador: "Escuchar Mayor vs menor" uno atrás del otro (la diferencia es una sola nota).

### 3.4 Modo Practicar

```mermaid
stateDiagram-v2
    [*] --> Escuchar
    Escuchar --> Elegir: suena el acorde en bloque
    Elegir --> Elegir: Repetir / Arpegiar (ayuda)
    Elegir --> Resultado: toca Mayor, menor, Dism. o Aum.
    Resultado --> Escuchar: Otro acorde
    Resultado --> Comparar: Escuchar el tuyo vs el correcto
    Comparar --> Escuchar
```

Pantalla:

```text
┌──────────────────────────────┐
│ acordes            (i) 12/15 │
│        [ ▶ Escuchar ]        │
│  [↻ Repetir] [🎵 Arpegiar]   │
│ ┌──────────┐ ┌──────────┐    │
│ │ Mayor 😀 │ │ menor 😢 │    │
│ └──────────┘ └──────────┘    │
│ ┌──────────┐ ┌──────────┐    │
│ │ Dism. 😱 │ │ Aum. 🌀  │    │
│ └──────────┘ └──────────┘    │
│  Niveles: ●●○○               │
└──────────────────────────────┘
```

### 3.5 Niveles (de fácil a difícil)

| Nivel | Opciones | Por qué ese orden |
|---|---|---|
| 1 | Mayor · menor | El contraste más claro y el más usado |
| 2 | + Disminuido | Se parece al menor; se distingue por la tensión |
| 3 | + Aumentado | El menos frecuente, se reconoce por "raro" |
| 4 (después) | Inversiones (la 3ra o la 5ta abajo) | Mismo acorde, otro color; ya es nivel avanzado |

**Detalles de sonido:** raíz al azar entre Do3 y Do4, acorde en posición cerrada, duración ~1,5 s. Tocar en bloque por defecto; **"Arpegiar" es ayuda libre** (no corta la racha ni penaliza). Además, arriba se incluyen chips toggleables al estilo de *Células rítmicas* para activar/desactivar tipos de acorde si se quiere practicar un subconjunto puntual (por ejemplo, solo Mayor vs. Disminuido).

---

## 4. Actividad 2: Escalas en el piano

### 4.1 La teoría en un dibujo

Una escala es un **patrón de pasos**. Si sabés el patrón, podés armarla desde cualquier nota.

**Escala mayor = T · T · S · T · T · T · S** (T = tono = 2 semitonos, S = semitono = 1)

```text
 Re mayor

 RE ──T── MI ──T── FA# ─S─ SOL ──T── LA ──T── SI ──T── DO# ─S─ RE
 1        2        3       4         5        6        7       8

          ↑ el patrón "empuja" a subir Fa y Do para que los pasos cierren
```

Escalera visual (cada escalón alto = tono, bajo = semitono):

```text
                                                       ┌── RE
                                              ┌── DO# ─┘  S
                                     ┌── SI ──┘ T
                            ┌── LA ──┘ T
                   ┌── SOL ─┘ T
              ┌ FA#┘ S
     ┌── MI ──┘ T
 RE ─┘ T
```

**Regla de escritura:** cada letra aparece **una sola vez** (Re, Mi, Fa, Sol, La, Si, Do). Por eso es Fa♯ y no Sol♭. La app tiene que nombrar las notas respetando esto.

### 4.2 Tipos de escala por etapas

| Etapa | Escala | Patrón |
|---|---|---|
| 1 | Mayor | T T S T T T S |
| 2 | menor natural | T S T T S T T |
| 3 | menor armónica | T S T T S **T+S** S ← aparece el "tono y medio" |
| 4 | menor melódica (subiendo) | T S T T T T S |
| 5 (después) | Pentatónica, modos (dórico, mixolidio...) | — |

### 4.3 Modo Practicar (lo que propusiste)

El sistema dice **"Re mayor"** y vos marcás las notas en el piano.

```text
┌───────────────────────────────────┐
│ escalas                (i)  8/10  │
│      Armá la escala de            │
│        RE MAYOR                   │
│  ┌─┬█┬─┬█┬─┬─┬█┬─┬█┬─┬█┬─┬─┬█┬─┐   │
│  │ │ │●│ │●│●│ │●│ │●│ │●│●│ │ │   │  ← teclas tocadas
│  └─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┘   │
│  Re  Mi  Fa#  Sol  La  Si  Do#  Re │  ← se van llenando
│  [Borrar última]     [Comprobar]   │
└───────────────────────────────────┘
```

Flujo:

```mermaid
flowchart LR
    A["Te nombra la escala<br/>ej: Re mayor"] --> B["La tónica ya viene marcada"]
    B --> C["Tocás las 7 notas siguientes<br/>cada tecla suena"]
    C --> D{"Comprobar"}
    D -->|"Bien"| E["Suena la escala entera<br/>+ patrón T T S T T T S en verde"]
    D -->|"Error"| F["Marca en rojo el paso que falló<br/>ej: Mi a Fa es S, tenía que ser T"]
    F --> G["Ver solución / Reintentar"]
```

**Lo más didáctico del error:** no solo decir "mal", sino mostrar **qué paso del patrón se rompió**:

```text
 Tu escala:   Re  T  Mi  S  Fa   T  Sol ...
 Patrón:          T      T       S
                         ✗  ← acá tenía que ser un tono: Fa#
```

**Regla de entrada:** las notas se tocan **en orden** (de la tónica hacia arriba), para reforzar el patrón de tonos y semitonos paso a paso.

**Ayudas opcionales** (apagadas en niveles altos):

- Mostrar el patrón `T T S T T T S` arriba del piano.
- Mostrar los nombres de las notas en las teclas.

**Niveles:**

| Nivel | Escalas |
|---|---|
| 1 | Do, Sol, Fa mayor (0 o 1 alteración) |
| 2 | Re, La, Si♭, Mi♭ mayor |
| 3 | Todas las mayores |
| 4+ | menores (natural, armónica, melódica) |

**Piano en celular:** ventana de 1 octava + margen, empezando en la tecla blanca de la tónica o la anterior (9–10 teclas blancas). Entran bien en 360 px sin hacer scroll.

> [!NOTE]
> Más adelante se puede sumar el ejercicio inverso de oído: **suena una escala y adivinás qué tipo es** (mayor, menor natural, armónica...). Reusa todo lo anterior.

---

## 5. Actividad 3: Grados armónicos I · IV · V

### 5.1 La teoría en un dibujo

En una tonalidad, cada acorde cumple un rol. En Do mayor:

```text
   I  = Do  (Do Mi Sol)   🏠  CASA      reposo, "ya llegué"
  IV  = Fa  (Fa La Do)    🚶  PASEO     se abre, se aleja un poco
   V  = Sol (Sol Si Re)   🧲  TENSIÓN   quiere volver a casa
```

```mermaid
flowchart LR
    I["I 🏠 casa"] --> IV["IV 🚶 paseo"]
    IV --> V["V 🧲 tensión"]
    V -->|"resuelve"| I
    I --> V
    IV --> I
```

Canciones hechas casi solo con I, IV y V: *La Bamba*, *Twist and Shout* y el blues de 12 compases.

### 5.2 Ritmo armónico y tu idea de 6 acordes en 2 compases

Tu propuesta de **`negra · negra · blanca` × 2** cierra exacto en 4/4 (`1 + 1 + 2 = 4` tiempos por compás → 3 acordes por compás, 6 en total).

Para que no resulte demasiado rápido al arrancar (cambiar de acorde en cada negra exige bastante reflejo), se organiza de forma progresiva y dejamos tu formato como **Nivel 4**:

| Nivel | Secuencia | Ritmo armónico | Ejemplo |
|---|---|---|---|
| 1 | 4 acordes, **siempre empieza en I** | 1 acorde por compás (redonda) | I · IV · V · I |
| 2 | 4 acordes, empieza en I, el resto libre | 1 por compás | I · V · IV · V |
| 3 | 4 acordes, orden libre | 1 por compás | IV · I · V · I |
| 4 | **6 acordes en 2 compases** (tu idea) | **Negra · negra · blanca** (×2) | I IV V · I V I |

Grilla de lo que se escucha (nivel 1, 80 BPM):

```text
 Cuenta    │ Compás 1    │ Compás 2    │ Compás 3    │ Compás 4    │
 ● ● ● ●   │ 𝅝  ?        │ 𝅝  ?        │ 𝅝  ?        │ 𝅝  ?        │
           │ (siempre I) │             │             │             │
```

Grilla nivel 4 (`negra · negra · blanca` × 2 en 4/4):

```text
 │ Compás 1                 │ Compás 2                 │
 │ ♩ ?     ♩ ?     𝅗𝅥  ?      │ ♩ ?     ♩ ?     𝅗𝅥  ?      │
 │ 1       2       3  4     │ 1       2       3  4     │
```

### 5.3 Dos detalles que hacen que suene a música real

**1. Antes del ejercicio, fijar la tonalidad.** Sin referencia, I, IV y V son solo tres acordes mayores iguales. Se toca una cadencia corta `I – IV – V – I` (o solo el I largo) y recién ahí el ejercicio. Así trabaja *Functional Ear Trainer*, y es la clave para oír **funciones** y no solo acordes sueltos.

**2. Enlace de voces (no saltar todo el acorde).** Tocar los tres acordes en posición fundamental suena robótico. Mejor mantener las notas cerca y poner la fundamental en el bajo:

| Grado | Bajo | Voces arriba (en Do) |
|---|---|---|
| I | Do2 | Mi4 · Sol4 · Do5 |
| IV | Fa2 | Fa4 · La4 · Do5 |
| V | Sol2 | Re4 · Sol4 · Si4 |

El bajo da la pista principal (Do, Fa o Sol) y las voces de arriba casi no se mueven, como pasa en una canción.

### 5.4 Modo Practicar: reusa la interfaz de Células rítmicas

Se arma igual que el compás de ritmo (casilleros + paleta), que ya funciona bien:

```text
┌──────────────────────────────────┐
│ grados I IV V         (i)  9/12  │
│  [ ▶ Escuchar ]  Tonalidad: Do   │
│                                  │
│  Tu secuencia                    │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ │
│  │  I  │ │  ?  │ │  ?  │ │  ?  │ │
│  └─────┘ └─────┘ └─────┘ └─────┘ │
│                                  │
│  ┌──────┐  ┌──────┐  ┌──────┐    │
│  │ I 🏠 │  │ IV 🚶│  │ V 🧲 │    │  ← paleta
│  └──────┘  └──────┘  └──────┘    │
│  [Comprobar]  [Borrar]           │
└──────────────────────────────────┘
```

Al comprobar: verde y rojo por casillero, "Era: V", y se puede escuchar tu secuencia contra la correcta.

**Opcional:** mostrar los nombres reales según la tonalidad (en Sol: I = Sol, IV = Do, V = Re), para conectar grados con cifrado.

---

## 6. Benchmark: apps parecidas

> [!NOTE]
> Comparación hecha a partir de descripciones públicas; no probé cada app en profundidad. Sirve para tomar ideas, no como ficha técnica exacta.

| App | Plataforma | Acordes | Escalas | Progresiones I IV V | Aprender/Practicar | Idea para tomar |
|---|---|---|---|---|---|---|
| **EarMaster** | Desktop + móvil | ✅ completo | ✅ enorme | ✅ fuerte | Cursos guiados | Progresión de niveles muy ordenada; respuesta cantada con micrófono |
| **Perfect Ear** | Android / iOS | ✅ | ✅ | ✅ | Teoría + ejercicios | Mezcla teoría corta con práctica diaria; buena para celular |
| **Functional Ear Trainer** (Benbassat) | Móvil, gratis | Poco | No | ✅ por función | Solo práctica | **Fijar la tonalidad con una cadencia antes de cada pregunta** |
| **Tenuto / musictheory.net** | iOS + web | ✅ configurable | ✅ | Básico | Lecciones separadas de ejercicios | Lecciones cortas y visuales, ejercicios configurables (elegís qué tipos entran) |
| **Teoria.com** | Web | ✅ | ✅ | ✅ | Tutoriales + ejercicios | Tutoriales con piano interactivo al lado del texto |
| **ToneDear** | Web | ✅ | ✅ | ✅ | Práctica | Interfaz mínima y rápida, filtros por tipo |
| **Complete Ear Trainer** | Móvil | ✅ | ✅ | ✅ | Capítulos con desbloqueo | Gamificación por capítulos y estrellas |

### Qué tiene BurpEars que las otras no

- **Canciones de referencia y caras de músicos** con reacciones. Casi ninguna lo hace con este tono.
- **Cantar con micrófono** en el navegador, sin instalar nada.
- **Español rioplatense** y humor propio.
- **Sin cuenta**, progreso local, se puede instalar y usar sin conexión.

### Ideas del benchmark que conviene adoptar

1. **Cadencia previa en Grados** (de Functional Ear Trainer).
2. **Elegir qué opciones entran en el ejercicio** (de Tenuto y ToneDear), implementado con **chips toggleables al estilo de Células rítmicas** (ej. activar/desactivar Mayor, menor, Disminuido, Aumentado).
3. **Niveles que se desbloquean por racha** (de Complete Ear Trainer): usando el sistema de racha actual (por ejemplo, 10 aciertos seguidos para desbloquear el siguiente nivel).
4. **Teoría al lado del piano** (de Teoria.com): es la base de las fichas de Aprender.

---

## 7. Arquitectura técnica (qué se construye una vez y sirve para todo)

```mermaid
flowchart TB
    subgraph Base["Base compartida (Fase 0)"]
        T["lib/theory<br/>notas y escritura correcta<br/>acordes, escalas, grados"]
        PK["PianoKeyboard interactivo<br/>teclas tocables + resaltado"]
        SE["SynthEngine<br/>+ playChord + playProgression"]
    end

    T --> ACO["Acordes"]
    T --> ESC["Escalas"]
    T --> GRA["Grados"]
    PK --> ESC
    PK --> ACO
    PK --> LIB["Fichas de Aprender"]
    SE --> ACO
    SE --> GRA
    SE --> LIB

    ACO --> ST["Stores Zustand con persist<br/>chord / scale / degree"]
    ESC --> ST
    GRA --> ST
    ST --> RES["Resultados"]
```

| Pieza | Qué es | Notas |
|---|---|---|
| `lib/theory/` | Funciones puras: nombres de notas con la escritura correcta (Fa♯ vs Sol♭), fórmulas de acordes, patrones de escalas, voicings de grados | 100 % testeable con Vitest |
| `PianoKeyboard` | Piano **tocable** (hoy `MiniPiano` solo muestra) | Se usa en Escalas, Acordes y Aprender |
| `SynthEngine` | Ya toca varias notas a la vez con `playNote`; falta un helper de acorde y de progresión | Cambio chico |
| Stores | `chord-store`, `scale-store`, `degree-store` con el mismo patrón (`version`, `sanitize`, `migrate`) | Sus puntajes se suman a Resultados |
| Rutas | `/acordes`, `/escalas`, `/grados`, `/aprender`, `/aprender/intervalos`... | Agregarlas a la lista de precache del service worker |
| Tema | 3 colores nuevos en `globals.css` (`data-theme`) | Propuesta: Acordes naranja `#ff8a3d`, Escalas azul `#4f9dff`, Grados rosa `#f06cc0` |
| `(i)` | Sumar sus textos en `activity-info.ts` | Ya existe el componente |
| Ilustraciones | Una por tarjeta del Home | Mismo estilo que oreja / boca / célula |

---

## 8. Hoja de ruta

```mermaid
flowchart LR
    F0["Fase 0<br/>Base compartida<br/>teoría + piano + acordes en el sintetizador"] --> F1["Fase 1<br/>Aprender: Intervalos<br/>reusa contenido ya hecho"]
    F1 --> F2["Fase 2<br/>Acordes tríadas<br/>el más simple"]
    F2 --> F3["Fase 3<br/>Escalas en el piano<br/>necesita el piano tocable"]
    F3 --> F4["Fase 4<br/>Grados I IV V<br/>reusa la interfaz de ritmo"]
    F4 --> F5["Fase 5<br/>Fichas de Aprender<br/>Acordes, Escalas, Grados"]
```

| Fase | Entregable | Por qué en este orden | Tamaño estimado |
|---|---|---|---|
| 0 | `lib/theory` + tests, `PianoKeyboard`, `playChord` | Todo lo demás depende de esto | M |
| 1 | Biblioteca de intervalos + reestructura del Home (Aprender / Practicar) | El contenido ya existe; valida el patrón Aprender antes de escribir más fichas | S–M |
| 2 | Acordes: Practicar (niveles 1–3) + ficha mínima | Opción múltiple simple, parecida a Adivinar | M |
| 3 | Escalas: Practicar con piano (mayores) | Lo más nuevo en interacción | M–L |
| 4 | Grados: Practicar niveles 1–3 | Reusa casilleros y paleta de Células rítmicas | M |
| 5 | Fichas completas + menores + nivel 4 de grados | Pulido y profundidad | M |

### Criterio de "listo" para cada actividad

- [ ] Se juega completa en celular de 360 px sin scroll horizontal.
- [ ] Puntaje separado en Resultados y persistido (sobrevive a recargar).
- [ ] Botón `(i)` con texto y botón "Repasar" que lleva a su ficha.
- [ ] Funciona sin conexión (ruta precacheada).
- [ ] Tests de la teoría en verde (por ejemplo, Re mayor = Re Mi Fa♯ Sol La Si Do♯).
- [ ] Probado a oído: los acordes y progresiones suenan bien, no solo "correctos".

---

## 9. Riesgos y cómo evitarlos

| Riesgo | Por qué pasa | Cómo se evita |
|---|---|---|
| El Home se llena de tarjetas | Pasamos de 4 a 7 juegos + fichas | Dos filas (Practicar / Aprender) en vez de una sola tira |
| I, IV y V suenan todos iguales | Sin tonalidad de referencia son 3 acordes mayores | Cadencia previa + bajo marcado |
| Aumentado y disminuido se confunden al principio | Los dos son "raros" | Entran en niveles distintos; comparador lado a lado en Aprender |
| Escritura de notas mal (Sol♭ en vez de Fa♯) | Fácil de programar mal | Regla "una letra por nota" en `lib/theory` + tests |
| El piano no entra en el celu | 2 octavas son mucho en 360 px | Ventana de 1 octava + margen desde la tónica |
| Sonido de sintetizador pobre en acordes | Ondas simples se embarran al sumar notas | Bajar volumen por voz, envolvente suave; probar a oído antes de dar por terminado |

---

## 10. Decisiones cerradas

1. **Estructura:** Opción **C** — sección **Aprender** propia + botón «Repasar» en cada juego (en *Adivinar*, solo en el cartel de resultado por regla antiespoiler).
2. **Orden de implementación:** Arrancar por **Fase 0 (Base compartida)** y **Fase 1 (Biblioteca de intervalos con caras y canciones)**, luego Acordes (Fase 2), Escalas (Fase 3) y Grados (Fase 4).
3. **Acordes:** «Arpegiar» es **ayuda libre** (no corta racha). Filtros de opciones con chips toggleables (estilo *Células rítmicas*) + niveles desbloqueables por racha.
4. **Escalas:** Las notas se tocan **en orden** (de la tónica hacia arriba).
5. **Grados:** Cadencia previa `I – IV – V – I` para fijar tonalidad; niveles 1–3 con 4 acordes (1 por compás) y Nivel 4 con 6 acordes en 2 compases de **`negra · negra · blanca` × 2** (en 4/4).
6. **Colores y recursos visuales:** Acordes naranja `#ff8a3d`, Escalas azul `#4f9dff`, Grados rosa `#f06cc0`; emojis/ilustraciones por tipo de acorde (iterables luego de probarlo).
