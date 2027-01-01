# BurpEars — reglas del proyecto

Reglas de producto, diseño, audio y trabajo acordadas hasta ahora. Si algo cambia, se actualiza acá.

## 1. Producto

- **Nombre:** BurpEars (juego de palabras: *burpees* + *ears*, "ejercicio para las orejas"). Logo: oreja musculosa con vincha, flexionando el brazo.
- **Idioma de la interfaz:** español rioplatense, con voseo ("Escuchá", "Elegí", "Adiviná").
- **Módulos de la app**, agrupados en **Practicar**, **Aprender** y **Resultados** (`src/lib/modules.ts`):
  - **Practicar** (`MODULES`):
    1. **Cantar intervalos** → `/intervalos/cantar` (coral `#f4726f`)
    2. **Adivinar intervalos** → `/intervalos/adivinar` (turquesa `#14d6cc`)
    3. **Células rítmicas** → `/ritmo` (amarillo `#ffcf3f`). El módulo se llama «Células rítmicas», no «Ritmo».
    4. **Acordes tríadas** → `/acordes` (naranja `#ff8a3d`)
    5. **Escalas en el piano** → `/escalas` (azul `#4f9dff`)
    6. **Grados I · IV · V** → `/grados` (rosa `#f06cc0`)
  - **Aprender** (`LEARN_MODULES`, celeste `#38bdf8`, fichas sin puntaje ni apuro):
    - **Biblioteca de intervalos** → `/aprender/intervalos` (los 12 intervalos asc/desc, personajes, piano y 51 canciones de referencia, con audio propio independiente de `useTrainer`)
    - **Acordes tríadas** → `/aprender/acordes`
    - **Escalas** → `/aprender/escalas`
    - **Grados I · IV · V** → `/aprender/grados`
  - **Resultados** → `/resultados` (violeta `#a78bfa`). No es un juego: muestra el progreso de todos los módulos (ver «Progreso y persistencia»).
  - **Partitura** → **deshabilitada** (`/partitura` redirige al home; el código del editor se conserva). La tarjeta «Próximamente» está oculta en el Home.
- `/intervalos` redirige a `/intervalos/cantar`.
- **Ayuda contextual `(i)`:** cada actividad tiene un botón `(i)` junto al título (`ActivityInfoButton`, `<dialog>` nativo) con «Cómo funciona», «Sentido musical» y tip opcional. Todos los textos viven centralizados en `src/lib/activity-info.ts`.
- **Acceso «Repasar»:** los entrenadores enlazan a su ficha de *Aprender*. En **Adivinar intervalos**, el botón «Repasar» aparece **solo en el cartel de resultado** para respetar la regla antiespoiler.

### Adivinar intervalos (modo sorpresa)

- La app elige el intervalo **y su dirección** (ascendente/descendente) al azar; adivinar ambos es parte del juego.
- El usuario escucha, canta raíz y objetivo, y después **nombra** el intervalo. El puntaje depende de nombrarlo, no de la afinación.
- **Regla antiespoiler:** los ejemplos musicales (canciones de referencia, su título y el botón "Escuchar referencia") **no aparecen ni suenan hasta que el usuario da su respuesta**. Si no, se podría resolver mirando el ejemplo en vez de usar el oído.
  - La UI oculta la lista de canciones mientras no esté respondido.
  - `playReference` además lo bloquea en el hook, por si algún botón se escapa.
  - Tampoco se revela el nombre del intervalo ni el personaje antes de responder.

### Cantar intervalos (modo elegir)

- El usuario elige el intervalo y la dirección; ahí los ejemplos y las canciones de referencia están disponibles como ayuda.
- Las canciones de referencia se muestran como botones con el título; **tocar el título reproduce la canción** (volver a tocarlo la repite). No hay un botón aparte de "Tocar la canción": era de cuando había un solo ejemplo.
- El puntaje depende de la afinación del intervalo cantado.

### Células rítmicas

- Se escucha un compás de 4 tiempos y se arma eligiendo la célula de cada tiempo. Tiene cuenta previa y metrónomo opcional.
- **Un solo botón grande para escuchar:** dice "Escuchar ritmo" al empezar y pasa a "Repetir" (mismo botón). Hasta que suena el primer ritmo, el compás y las células se ven atenuados y deshabilitados.
- **No hay "Otro ritmo" mientras se adivina:** si estuviera a mano, sería más fácil reiniciar el ejemplo que probar. "Otro ritmo" y "Repetir" solo aparecen en el cartel de resultado, después de comprobar (verde si acierta, rojo si no, con la solución en notación y colores por tiempo).
- **"Me rindo"** (junto a Comprobar y Borrar) salta directo a otro ritmo, pero **cuenta como error**: suma un intento y corta la racha. Así nunca es más fácil rendirse que probar. No muestra la solución.
- El alto de la zona del compás es fijo (`min-h-52`) para que no salte al aparecer el cartel.

### Acordes tríadas (`/acordes`)

- Reconocimiento auditivo de tríadas en posición cerrada: **Mayor**, **menor**, **Disminuido** y **Aumentado** (raíz al azar entre Do3 y Do4).
- **3 niveles progresivos:** Nivel 1 (Mayor · menor), Nivel 2 (+ Disminuido), Nivel 3 (+ Aumentado). Se desbloquea el siguiente nivel tras **10 aciertos seguidos** (`unlockStreak`) en el nivel más alto desbloqueado.
- **Chips toggleables (estilo Células rítmicas):** permiten practicar cualquier subconjunto de al menos 2 tipos. Si se desactiva un acorde requerido por el nivel actual, `unlockStreak` se reinicia y no avanza el desbloqueo hasta reactivarlo (`qualifiesForUnlock`).
- **«Arpegiar» es ayuda libre:** reproduce las 3 notas separadas sin penalizar ni cortar la racha.
- **«Me rindo»** cuenta como error y corta la racha. Al fallar, se pueden comparar «Tu respuesta» vs «Correcto» y ver las 3 teclas iluminadas en `PianoKeyboard`.

### Escalas en el piano (`/escalas`)

- El sistema pide una escala (ej. *Re mayor*) y el usuario marca las 8 notas **en orden** en `PianoKeyboard` (la tónica ya viene marcada).
- **4 niveles:** Nivel 1 (Do/Sol/Fa mayor), Nivel 2 (+ Re/La/Si♭/Mi♭ mayor), Nivel 3 (12 mayores), Nivel 4 (menores natural, armónica y melódica). Desbloqueo cada **5 escalas seguidas**.
- Ventana de piano ajustada a 1 octava + margen desde la tónica (8–9 teclas blancas para entrar cómoda en celular).
- Escritura diatónica estricta (`src/lib/theory/`): cada letra musical aparece una sola vez (en Re mayor es `Fa♯` y `Do♯`, nunca `Sol♭` ni `Re♭`). Al fallar, muestra el **paso exacto** (`T`, `S`, `T+S`) que se rompió y permite alternar «Ver solución en piano».
- Ayudas opcionales con chips: «Patrón T/S» y «Nombres».

### Grados armónicos I · IV · V (`/grados`)

- Reconocimiento funcional de `I` (casa), `IV` (paseo) y `V` (tensión) con enlace de voces y fundamental clara en el bajo (`voiceLeadDegree`).
- **Cadencia previa opcional** (`I – IV – V – I`, activa por defecto) para fijar la tonalidad antes de cada secuencia, más botón «🎹 Cadencia» disponible en cualquier momento.
- **4 niveles:** Nivel 1 (4 acordes, 1 por compás, empieza y termina en I con el 1ro prellenado), Nivel 2 (4 acordes, empieza en I), Nivel 3 (4 acordes libres), Nivel 4 (**6 acordes en 2 compases `negra · negra · blanca` × 2** en 4/4). Desbloqueo cada **5 secuencias seguidas**.
- Interfaz de casilleros + paleta `I / IV / V` (con cifrado real opcional según la tonalidad) y comparación «Tu secuencia» vs «Correcta» al fallar.

## 2. Audio

- **Los ejemplos no se superponen:** cuando empieza un sonido nuevo, el anterior se corta (con un fundido de ~30 ms para evitar clics).
  - Intervalos, Acordes, Escalas, Grados y Aprender: `SynthEngine.stopAll()` (con `playNote`, `playSequence`, `playChord` y `playProgression` con compensación de volumen polifónica).
  - Ritmo: `RhythmPlayer.stop()`, llamado al inicio de `play()`; corta notas y clics.
- Mientras la app suena, el micrófono se ignora (`mutedRef`) para no detectarse a sí misma.
- Todo el timing va en el reloj del hardware (`AudioContext`), no en `setTimeout`.
- La teoría musical pura (escritura diatónica, tríadas, escalas, diagnóstico de pasos, voicings de grados) vive en `src/lib/theory/`, sin dependencias de DOM ni Web Audio.

## 3. Diseño

- **Fondo:** casi negro liso (`#0b0c10`), sin degradés de fondo. Modo oscuro único.
- **Tipografía:** Plus Jakarta Sans (variable `--font-geist-sans` por compatibilidad), pesos fuertes en títulos.
- **Paleta por módulo** (acento y sombra del botón):
  | Módulo | Acento | Borde del botón |
  |---|---|---|
  | Adivinar | `#14d6cc` | `#0b6f6b` |
  | Cantar | `#f4726f` | `#a93a38` |
  | Células rítmicas | `#ffcf3f` | `#a8820f` |
  | Acordes tríadas | `#ff8a3d` | `#b45309` |
  | Escalas | `#4f9dff` | `#1d4ed8` |
  | Grados I · IV · V | `#f06cc0` | `#a21caf` |
  | Aprender | `#38bdf8` | `#0369a1` |
  | Resultados | `#a78bfa` | `#6d4fd1` |
- **Cómo se aplica el tema:** cada entrenador pone `data-theme` (`recognize` / `sing` / `rhythm` / `chords` / `scales` / `degrees` / `learn` / `stats`) en su `<main>`. En `globals.css` ese scope **remapea la escala `emerald-*`** de Tailwind y `--accent-edge`. Por eso el código usa `emerald-*` para "el color del módulo"; no hardcodear colores de acento.
- **Botones y bordes:** botones de píldora (`rounded-full`), tarjetas muy redondeadas (`rounded-3xl`). Los botones principales son tipo tecla (borde inferior sólido que se aplasta al presionar).
- **Home:** grilla de **2 columnas de botones compactos en mobile** (6 juegos en 3×2 sin scroll horizontal) y **3 columnas en desktop**, seguida de la sección **Aprender** y la barra de **Resultados**. Cada tarjeta entera es un enlace clickeable. El menú y el Home salen de `MODULES` y `LEARN_MODULES`.
- **Menú (`SuiteShell`):** barra lateral fija en escritorio/tablet y menú hamburguesa en celular, agrupado en Inicio / Practicar / Aprender / Resultados (**Ajustes no existe**). El menú mobile anima apertura y cierre de forma gradual (`350ms`, `grid-rows-[0fr]` ↔ `1fr`, `opacity`, `transform`, ícono hamburguesa ↔ `×`, cierre con `Escape` y `inert` cuando está cerrado, respetando `prefers-reduced-motion`).
- **404 controlada:** `src/app/not-found.tsx` usa `SuiteShell` con tema oscuro y enlaces de vuelta al inicio y a los módulos.
- **Accesibilidad:** foco visible, `aria-*` en grupos de opciones, ilustraciones decorativas con `aria-hidden`, respetar `prefers-reduced-motion`.

## 4. Progreso y persistencia

- **Sin base de datos ni backend:** el progreso se guarda en `localStorage` del dispositivo con el middleware `persist` de Zustand. No se sincroniza entre dispositivos.
- **Stores y claves:**
  - `useTrainer` (`burpears:trainer` — intervalos)
  - `useRhythm` (`burpears:rhythm` — células rítmicas)
  - `useChords` (`burpears:chords` — acordes tríadas)
  - `useScales` (`burpears:scales` — escalas)
  - `useDegrees` (`burpears:degrees` — grados I · IV · V)
  Cada store tiene `version`, `sanitize` y `migrate`.
- **Qué se guarda:** idioma, puntajes independientes por juego, niveles y desbloqueos, preferencias de ayuda (`showPattern`, `showLabels`, `playCadenceFirst`, `showChordNames`, `bpm`, `subdivision`, `includeRests`, `metronome`), chips habilitados en Acordes y aciertos por intervalo dirigido (`byInterval`).
- **Qué NO se guarda:** el desafío en curso (`phase`, `currentId`, notas, evaluación, intento actual). Los ejercicios en curso sobreviven a navegar entre secciones (viven en el store) pero no a recargar.
- **Si cambia la forma de los datos:** subir `version` y convertir lo viejo en `migrate`; nunca cambiarla sin migración o se pierde el progreso de la gente. Lo leído de `localStorage` se valida (`sanitize`) antes de usarse.
- **Hidratación:** los stores usan `skipHydration`; `<StoreHydrator />` (en `layout.tsx`) los carga después de montar y pide `navigator.storage.persist()`. Mientras no esté cargado (`useHydrated()`), los contadores se ven atenuados. Los componentes no deben leer `localStorage` directamente.
- El almacenamiento va por `safe-storage.ts`: si `localStorage` falla (modo privado, cuota), cae a memoria sin romper la app.

## 5. PWA, SEO y analítica

- **Open Graph / compartir:** `metadataBase: new URL("https://burpears.vercel.app")`, `openGraph` y `twitter` (`summary_large_image`) en `src/app/layout.tsx`, con imagen estática `src/app/opengraph-image.png` (`1200×630`) y `src/app/opengraph-image.alt.txt`.
- **Analítica:** `<Analytics />` de `@vercel/analytics/next` en `src/app/layout.tsx` (visitas sin cookies; reporta solo cuando está habilitado en el dashboard de Vercel).
- **Manifest:** `src/app/manifest.ts` (Next lo sirve en `/manifest.webmanifest`). `display: standalone`, `orientation: portrait`, `background_color` y `theme_color` = `#0b0c10`. Si cambia el fondo de la app, cambiarlo en el manifest y en `viewport.themeColor` (`layout.tsx`).
- **Íconos:** `public/icons/icon-192.png` y `icon-512.png` (el logo sobre transparente, como el favicon) e `icon-maskable-512.png` (logo al ~62 % centrado sobre `#0b0c10`, para el recorte circular de Android). `src/app/icon.png` y `src/app/apple-icon.png` los enlaza Next solo; el de Apple es opaco (iOS pinta de negro lo transparente). Todos salen de `public/images/favicon.png`; si cambia el logo, regenerarlos desde ahí.
- **iOS:** `appleWebApp` en el `metadata` con barra de estado `black` (opaca): la página queda debajo de la barra y no hace falta `safe-area`. Si algún día se pasa a `black-translucent`, hay que agregar `viewportFit: "cover"` y padding con `env(safe-area-inset-*)`.
- **Offline (service worker con Serwist):**
  - El código del worker es `src/app/sw.ts`; **no** forma parte del bundle de la app. `src/app/serwist/[path]/route.ts` lo empaqueta con esbuild y lo sirve estático en `/serwist/sw.js`; `<SerwistProvider>` (en `layout.tsx`) lo registra.
  - Precachea el shell de todas las pantallas activas (`/`, `/intervalos/*`, `/ritmo`, `/acordes`, `/escalas`, `/grados`, `/resultados`, `/aprender/*` y `/~offline`), todo `/_next/static` (incluidas las fuentes `.woff2`) y `public/`. Se instala en la primera visita y después todo abre sin conexión.
  - **Por qué el route handler usa `'use cache'`:** con `cacheComponents`, empaquetar con esbuild cuenta como I/O dinámico y la ruta pasaría a renderizarse en cada request (necesitaría esbuild y `sw.ts` en producción). Dentro de `'use cache'` corre una vez en el build. Se omiten `dynamic`/`dynamicParams`/`revalidate` que exporta la librería, porque `cacheComponents` los rechaza; por eso la lista de archivos servidos (`FILES`) está fija y lo demás da 404. Si se agrega otro archivo de salida (por ejemplo, sourcemap), sumarlo a `FILES`.
  - **Actualizaciones:** no hay `skipWaiting`. La versión nueva se baja y espera; `<UpdatePrompt />` muestra "Hay una versión nueva" y recién al tocar "Actualizar" se activa y se recarga. `reloadOnOnline` está apagado: volver a tener conexión nunca recarga la página en medio de un ejercicio.
  - **En `next dev` el service worker está apagado** (para no pelear con el HMR). Se prueba con `pnpm build && PORT=3100 pnpm start`.
  - **Cómo probar offline:** la navegación por la herramienta de Chrome del asistente se salta el service worker, así que ahí no sirve. En Chrome normal: DevTools → Application → Service Workers → Offline, y recargar. Para probarlo automatizado se usó un Chrome headless con perfil temporal y `Network.emulateNetworkConditions({ offline: true })` por CDP.
  - **Limitación conocida:** una URL que nunca se visitó ni se precacheó (por ejemplo, una escrita a mano) muestra la 404 de la app en vez de "Sin conexión": el worker entrega `/~offline`, pero el router de Next lo reemplaza al ver otra URL.
  - **Whisper (dictado de partitura, hoy deshabilitada):** los modelos los cachea transformers.js por su cuenta, y la primera descarga necesita conexión.
  - Los sitios no se actualizan solos entre builds: cada build genera un `sw.js` distinto (revisión de las páginas precacheadas), así que el navegador detecta la versión nueva.
- **Micrófono:** necesita HTTPS (en `localhost` también vale). En iPhone instalado, `getUserMedia` es lo más frágil: probarlo siempre en un dispositivo real.

## 6. Ilustraciones y marca

- Estilo: mancha de color con degradé + figura con trazo oscuro fino (3,5 px sobre `viewBox` 240 px), destellos y un hilito curvo abajo a la izquierda.
- Piel `#fde8d4 → #f3c4a0`, contorno `#1a1a1f`, notas crema `#fff6ec`.
- Las ilustraciones están en `src/components/illustrations.tsx`; el logo en `src/components/logo-mark.tsx`; el favicon en `src/app/icon.svg` (el logo sin las chispas, sobre un cuadrado oscuro redondeado).
- **Proceso para dibujar o editar SVG:** usar la skill `vector-illustration`, con IDs semánticos (`ear.helix`, `mouth.tongue`), validar con `validate_svg.py` y **mirar el render** sobre el fondo oscuro de la app (no solo sobre blanco). Comparar contra la imagen de diseño de referencia.
- En esta máquina no hay `rsvg-convert` ni CairoSVG; se renderiza con `qlmanage -t -s <px> -o <dir> archivo.svg`. No instalar herramientas sin avisar.

## 7. Código

- **Next.js 16 con cambios incompatibles:** leer la guía correspondiente en `node_modules/next/dist/docs/` antes de escribir código de Next (ver `AGENTS.md`).
- Los componentes y datos compartidos entre servidor y cliente no se exportan desde un archivo `"use client"` si el servidor los usa (por eso `MODULES` está en `src/lib/modules.ts`).
- Evitar diferencias servidor/cliente que rompan la hidratación (nada de `Date.now()`, `Math.random()` ni idioma del usuario en el render inicial). Si aparece un error de hidratación tras renombrar rutas, probar primero `rm -rf .next` y reiniciar `pnpm dev`.
- El estado vive en Zustand (`src/store/trainer-store.ts`, `src/store/rhythm-store.ts`); el audio, en clases sin React (`src/lib/audio`, `src/lib/rhythm`).
- Para documentación de librerías, consultar Context7 antes que memoria.

## 8. Verificación antes de dar algo por hecho

- `pnpm typecheck` (revisa la app y, aparte, el service worker con `tsconfig.sw.json`), `npx eslint src`, `npx vitest run` y `pnpm build` deben pasar. Hoy `eslint` tiene 3 errores previos (`set-state-in-effect` en `identify-modal.tsx` y `trainer-app.tsx`, y `refs` en `pitch-canvas.tsx`) y `mascot.test.ts` tiene 2 tests rotos por textos de mascota; ninguno es de cambios recientes.
- Los cambios visuales y de audio se prueban en `pnpm dev`; type-check y tests no cubren cómo se ve ni cómo suena.

## 9. Trabajo con el asistente

- Preguntar cuando hay una decisión de diseño con varias lecturas razonables; si no, avanzar con el criterio más conservador y avisarlo.
- Los commits terminan con la línea de atribución indicada por la configuración de Claude Code.
- Antes de borrar o sobrescribir algo, mirar qué hay.
