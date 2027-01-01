# Pendientes

## Textos y contenido
- [ ] Revisar textos escritos por IA (ej.: *"Ese ritmo no se te escapa"* en `src/components/rhythm/rhythm-trainer.tsx`, mensajes de feedback y textos de `(i)` en `src/lib/activity-info.ts`).
- [ ] Auditar las **23 melodías restantes** en `IMAGENES_PENDIENTES.md` (29 ya confirmadas) y retocar el ritmo de las 2 de 3ra mayor ascendente.

## Pruebas en dispositivo real y audio (Fase 5)
- [ ] Probar a oído el balance/volumen de acordes, escalas y progresiones `I · IV · V` (especialmente el tempo del Nivel 4 `negra · negra · blanca × 2`).
- [ ] Probar en celular real (`360–390px`): teclado de Escalas, casilleros de Grados, menú hamburguesa y modo **offline** en producción (`burpears.vercel.app` tras recarga + modo avión).

## Optimización y deuda técnica
- [ ] Limpiar y optimizar `public/images/`: borrar los 5 PNG huérfanos (`~1.3 MB`) y comprimir `logo.png`, `ear.png`, `mouth.png`, `rhythm.png` y `gershwin/happy.jpg` (bajaría `public/` de `4 MB` a `~1.5 MB`).
- [ ] Arreglar los 2 tests viejos rotos en `src/components/mascot.test.ts` y los 3 errores previos de eslint anotados en `REGLAS.md`.
- [ ] Tras deployar a Vercel: pasar `https://burpears.vercel.app/` por LinkedIn Post Inspector (para refrescar `og:image`) y confirmar Vercel Web Analytics activo.

## Expansiones futuras
- [ ] Inversiones de tríadas (Nivel 4 de Acordes), reconocimiento auditivo de escalas, pentatónica/modos.
- [ ] Módulos futuros: *Reconocer tipos de compases* y *Partitura*.
