# BurpEars — imágenes de personajes pendientes

La app muestra una imagen por **intervalo y dirección** en el cartel de resultado, con una versión **feliz** (acertó) y otra **triste** (falló).

- **Ubicación:** `public/images/<nombre>/happy.jpg` y `public/images/<nombre>/sad.jpg`.
- **Registro en el código:** `src/components/mascot.tsx` (`getMascotCharacter` y `CHARACTERS`).
- **Formato:** cuadrado o casi cuadrado, con la cara centrada: se recorta en círculo.

## Ya tienen imagen (24 de 24)

| Intervalo      | Personaje                                             | Checkear melodía                                                                  |
| -------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 2da menor asc  | Tiburón (Jaws) · John Williams                      | [ ] Tiburón (Jaws) · [ ] La Pantera Rosa                                         |
| 2da menor desc | Ludwig van Beethoven (Para Elisa)                     | [ ] Para Elisa · [ ] Fly Me to the Moon                                           |
| 2da mayor asc  | La torta (Cumpleaños feliz)                          | [ ] Cumpleaños feliz · [ ] Martinillo (Frère Jacques)                           |
| 2da mayor desc | Paul McCartney · The Beatles (Yesterday)             | [x] Yesterday · [ ] Mary Had a Little Lamb                                        |
| 3ra menor asc  | Ritchie Blackmore · Deep Purple (Smoke on the Water) | [ ] Smoke on the Water · [ ] Greensleeves · [ ] Arrullo (Canción de cuna)       |
| 3ra menor desc | Paul McCartney · The Beatles (Hey Jude)              | [x] Hey Jude · [x] Te quiero yo (Barney)                                          |
| 3ra mayor asc  | Louis Armstrong (When the Saints Go Marching In)      | [ ] When the Saints Go Marching In *(retocar ritmo)* · [x] Kumbaya              |
| 3ra mayor desc | Ludwig van Beethoven (5ta Sinfonía)                  | [ ] 5ta Sinfonía · [ ] Swing Low, Sweet Chariot · [ ] Águas de Março          |
| 4ta justa asc  | La novia (Marcha nupcial · Wagner)                   | [x] Bridal Chorus · [x] Arroz con leche                                           |
| 4ta justa desc | Wolfgang Amadeus Mozart (Pequeña serenata nocturna)  | [x] Pequeña serenata nocturna · [x] Born Free                                    |
| Tritono asc    | Homero Simpson · Los Simpson                         | [x] The Simpsons · [ ] Maria (West Side Story)                                    |
| Tritono desc   | Eddie de Pearl Jam (Even Flow)                        | [x] Even Flow · [x] Black Sabbath                                                 |
| 5ta justa asc  | Luke Skywalker · Star Wars                           | [x] Star Wars · [ ] Estrellita                                                    |
| 5ta justa desc | Pedro Picapiedra · Los Picapiedras                   | [x] Los Picapiedras · [ ] Game of Thrones                                         |
| 6ta menor asc  | John Lennon (In My Life · The Beatles)               | [x] In My Life (intro) · [x] The Entertainer · *(Conquest of Paradise oculta)* |
| 6ta menor desc | Tom Jobim (Chega de Saudade)                          | [x] Chega de Saudade · [x] Love Story                                             |
| 6ta mayor asc  | Carlos Gardel (El día que me quieras)                | [x] El día que me quieras · [x] My Way                                           |
| 6ta mayor desc | Thom Yorke · Radiohead (No Surprises)                | [x] No Surprises · [x] Nobody Knows the Trouble I've Seen                         |
| 7ma menor asc  | Agnetha de ABBA (The Winner Takes It All)             | [x] The Winner Takes It All · [ ] Somewhere (West Side Story)                     |
| 7ma menor desc | George Gershwin (An American in Paris)                | [x] An American in Paris · [ ] Watermelon Man · [ ] Blanca Navidad               |
| 7ma mayor asc  | Morten Harket · a-ha (Take On Me)                    | [x] Take On Me · [ ] Superman                                                     |
| 7ma mayor desc | Cole Porter (I Love You)                              | [x] I Love You · [ ] Have Yourself a Merry Little Christmas                       |
| 8va justa asc  | Judy Garland (Somewhere Over the Rainbow)             | [ ] Somewhere Over the Rainbow · [x] Singin' in the Rain                          |
| 8va justa desc | León Gieco (Todos los días un poco)                 | [x] Todos los días un poco · [ ] Doogie Howser, M.D. · [ ] Willow Weep for Me   |

## Faltan (0)

Los 24 intervalos ya tienen su personaje cargado.

---

## Revisión de melodías / motifs (52 canciones activas en catálogo)

Lista completa de canciones configuradas en `src/lib/audio/intervals-catalog.ts` para auditar auditivamente y ajustar notas/ritmo.

- **Revisadas y confirmadas:** 27 / 52
- **Pendientes de revisión:** 25 / 52

### 1. 2da menor

- **Ascendente (`m2-asc`):**
  - [X] **Tiburón (Jaws)** — John Williams
  - [ ] **La Pantera Rosa** — Henry Mancini
- **Descendente (`m2-desc`):**
  - [ ] **Para Elisa** — Ludwig van Beethoven
  - [ ] **Fly Me to the Moon** — Frank Sinatra

### 2. 2da mayor

- **Ascendente (`M2-asc`):**
  - [ ] **Cumpleaños feliz**
  - [ ] **Martinillo (Frère Jacques)**
- **Descendente (`M2-desc`):**
  - [X] **Yesterday** — The Beatles
  - [ ] **Mary Had a Little Lamb**

### 3. 3ra menor

- **Ascendente (`m3-asc`):**
  - [ ] **Smoke on the Water** — Deep Purple
  - [ ] **Greensleeves**
  - [ ] **Arrullo (Canción de cuna)** — Johannes Brahms
- **Descendente (`m3-desc`):**
  - [X] **Hey Jude** — The Beatles
  - [X] **Te quiero yo (Barney)**

### 4. 3ra mayor

- **Ascendente (`M3-asc`):**
  - [ ] **When the Saints Go Marching In** — Louis Armstrong *(retocar ritmo — prioridad baja)*
  - [X] **Kumbaya**
- **Descendente (`M3-desc`):**
  - [ ] **5ta Sinfonía** — Ludwig van Beethoven
  - [ ] **Swing Low, Sweet Chariot**
  - [ ] **Águas de Março** — Tom Jobim

### 5. 4ta justa

- **Ascendente (`P4-asc`):**
  - [X] **Bridal Chorus (Here Comes the Bride)** — Richard Wagner
  - [X] **Arroz con leche**
- **Descendente (`P4-desc`):**
  - [X] **Pequeña serenata nocturna** — Wolfgang Amadeus Mozart
  - [X] **Born Free** — John Barry

### 6. Tritono

- **Ascendente (`TT-asc`):**
  - [X] **The Simpsons** — Danny Elfman
  - [ ] **Maria (West Side Story)** — Leonard Bernstein
- **Descendente (`TT-desc`):**
  - [X] **Even Flow** — Pearl Jam
  - [X] **Black Sabbath** — Black Sabbath

### 7. 5ta justa

- **Ascendente (`P5-asc`):**
  - [X] **Star Wars (Main Theme)** — John Williams
  - [X] **Estrellita (Twinkle Twinkle)**
- **Descendente (`P5-desc`):**
  - [X] **Los Picapiedras**
  - [ ] **Game of Thrones** — Ramin Djawadi

### 8. 6ta menor

- **Ascendente (`m6-asc`):**

  - [X] **In My Life (intro)** — The Beatles
  - [X] **The Entertainer** — Scott Joplin

  - ~~**Conquest of Paradise** — Vangelis~~ *(oculta por ahora)*
- **Descendente (`m6-desc`):**

  - [X] **Chega de Saudade** — Tom Jobim
  - [X] **Love Story (Where Do I Begin)** — Francis Lai

### 9. 6ta mayor

- **Ascendente (`M6-asc`):**
  - [X] **El día que me quieras** — Carlos Gardel
  - [X] **My Way** — Frank Sinatra
- **Descendente (`M6-desc`):**
  - [X] **No Surprises** — Radiohead
  - [X] **Nobody Knows the Trouble I've Seen**

### 10. 7ma menor

- **Ascendente (`m7-asc`):**
  - [X] **The Winner Takes It All** — ABBA
  - [ ] **Somewhere (West Side Story)** — Leonard Bernstein
- **Descendente (`m7-desc`):**
  - [X] **An American in Paris** — George Gershwin
  - [ ] **Watermelon Man** — Herbie Hancock
  - [ ] **Blanca Navidad (White Christmas)** — Irving Berlin

### 11. 7ma mayor

- **Ascendente (`M7-asc`):**
  - [X] **Take On Me** — a-ha
  - [ ] **Superman (Love Theme)** — John Williams
- **Descendente (`M7-desc`):**
  - [X] **I Love You** — Cole Porter
  - [ ] **Have Yourself a Merry Little Christmas**

### 12. 8va justa

- **Ascendente (`P8-asc`):**
  - [X] **Somewhere Over the Rainbow** — Judy Garland
  - [ ] **Singin' in the Rain** — Gene Kelly
- **Descendente (`P8-desc`):**
  - [X] **Todos los días un poco** — León Gieco
  - [ ] **Doogie Howser, M.D.** — Mike Post
  - [ ] **Willow Weep for Me** — Ann Ronell

## Próximas secciones pendientes

- **Reconocer tipos de compases**: módulo para identificar auditivamente el compás:
  - Binarios: `2/4`, `3/4`, `4/4`
  - Ternarios (compuestos): `6/8`, `9/8`, `12/8`
  - Irregulares / raros: `5/4`, `7/4`, `5/8`, `7/8`, etc.
- **Partitura**: lectura musical básica.

## Quién consigue cada imagen

- **Ilustraciones propias** (las puede hacer el asistente en el estilo del logo, con versión feliz y triste, sin problemas de derechos): torta con velitas, Papá Noel, novia y trompeta.
- **Fotos de personas actuales:** hay que conseguirlas manualmente (el asistente no puede buscarlas ni descargarlas de forma confiable, y tienen derechos de autor). Alternativa: caricaturas ilustradas.

## Banco de variantes de canciones (referencia)

Listado de referencia (no cargado en código) por si se necesitan más ejemplos o reemplazos en el catálogo.

### 1. Intervalos ascendentes

| Intervalo | Canciones                                                                                                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unísono  | Gloria al Bravo Pueblo (Vicente Salias, 1810) · Jingle Bells (James Lord Pierpont, 1857) · Feliz Cumpleaños (Mildred Hill, 1893) · Let It Be (The Beatles, 1970) · Candle in the Wind (Elton John, 1973)                              |
| 2da menor | ¡O gloria inmarcesible! (Oreste Sindici, 1887) · White Christmas (Irving Berlin, 1954) · A Hard Day's Night (The Beatles, 1964) · Tema de Tiburón (John Williams, 1975) · Isn't She Lovely (Stevie Wonder, 1976)                     |
| 2da mayor | Martinillo (canción folk) · Himno Nacional Argentino (Blas Parera, 1813) · Noche de Paz (Franz Xaver Gruber, 1818) · Rodolfo el reno (J. Marks, 1939) · La Patita (Cri-Cri, 1957)                                                     |
| 3ra menor | Greensleeves (canción folk) · Anton pirulero (canción folk) · Georgia on My Mind (Hoagy Carmichael, 1930) · What the World Needs Now (Burt Bacharach, 1965) · Axel F (Beverly Hills Cop, 1985)                                       |
| 3ra mayor | For He's a Jolly Good Fellow (canción folk) · Morning Has Broken (canción folk) · Primavera (Antonio Vivaldi, 1721-25) · Himno Nacional Mexicano (Jaime Roca, 1854) · What a Wonderful World (George Douglas, 1967)                  |
| 4ta justa | We Wish You a Merry Christmas (canción folk) · Amazing Grace (John Newton, 1773) · Someday My Prince Will Come (F. Churchill, 1937) · Love Me Tender (Elvis Presley, 1956) · Black or White (Michael Jackson, 1991)                   |
| Tritono   | Maria – Coro (Leonard Bernstein, 1956) · The Simpsons Theme (Danny Elfman, 1989) · The Saint (Edwin Astley, 1997)                                                                                                                       |
| 5ta justa | Scarborough Fair (canción folk) · Byssan lull (canción folk) · Can't Help Falling in Love (Elvis Presley, 1961) · Perhaps Love (John Denver, 1981) · Top Gun Anthem (Harold Faltermeyer, 1986)                                       |
| 6ta menor | Go Down Moses (canción folk) · Vals en Do sostenido menor (Frédéric Chopin, 1847) · In My Life – introducción (The Beatles, 1965) · A Town With An Ocean View (Joe Hisaishi, 1989) · Close Every Door (Andrew Lloyd Webber, 1991) |
| 6ta mayor | My Bonnie Lies over the Ocean (canción folk) · Nocturno en Mi Mayor (Frédéric Chopin, 1830) · La traviata: Brindisi (Giuseppe Verdi, 1853) · My Way (Frank Sinatra, 1969) · Only Love (Nana Mouskouri, 1985)                        |
| 7ma menor | Maman les p'tits bateaux (canción folk) · Somewhere (Leonard Bernstein, 1957) · Theme from Star Trek (Alexander Courage, 1966) · The Winner Takes It All – Coro (ABBA, 1980)                                                          |
| 7ma mayor | Fantasy Island Theme (John Ottman, 1977) · Take on Me – Coro (A-ha, 1984) · Popular (Nada Surf, 1996) · Don't Know Why (Norah Jones, 2002)                                                                                             |
| 8va justa | Singin' in the Rain (Nacio Brown, 1929) · Over The Rainbow (Harold Arlen, 1939) · The Christmas Song (Robert Wells, 1945) · Blue Bossa (Kenny Dorham, 1963) · Ironic (Alanis Morissette, 1996)                                         |

### 2. Intervalos descendentes

| Intervalo | Canciones                                                                                                                                                                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unísono  | Gloria al Bravo Pueblo (Vicente Salias, 1810) · Jingle Bells (James Lord Pierpont, 1857) · Feliz Cumpleaños (Mildred Hill, 1893) · Let It Be (The Beatles, 1970) · Candle in the Wind (Elton John, 1973)                                      |
| 2da menor | Joy to the World (Isaac Watts, 1719) · Für Elise (Ludwig van Beethoven, 1810) · Fly Me to the Moon (Frank Sinatra, 1954) · All My Loving (The Beatles, 1963) · Fields of Gold (Sting, 1993)                                                   |
| 2da mayor | La Primera Navidad (canción folk) · Mary Tenía un Corderito (canción folk) · Eight Days a Week (The Beatles, 1964) · Yesterday (The Beatles, 1965) · Wonderwall (Oasis, 1995)                                                               |
| 3ra menor | The Star-Spangled Banner (Francis Key, 1814) · La mañana (Edvard Grieg, 1875) · Frosty the Snowman (Walter Rollins, 1950) · Hey Jude (The Beatles, 1968) · They Don't Care About Us (Michael Jackson, 1996)                                   |
| 3ra mayor | Swing Low, Sweet Chariot (canción folk) · Quinta Sinfonía (Ludwig van Beethoven, 1804) · Summertime (George Gershwin, 1935) · Giant Steps (John Coltrane, 1960) · Tears In Heaven (Eric Clapton, 1991) · Águas de Março (Tom Jobim, 1972) |
| 4ta justa | O Come, All Ye Faithful (John Wade, 1751) · Marcha Real (Espinosa de los Monteros, 1761) · Eine kleine Nachtmusik (W.A. Mozart, 1787) · I've Been Working on the Railroad (canción folk) · All of Me (Gerald Marks, 1931)                     |
| Tritono   | Blue 7 (Sonny Rollins, 1956) · Turn Back, O Man (Godspell, 1971) · YYZ (Rush, 1981) · Even Flow (Pearl Jam, 1991)                                                                                                                               |
| 5ta justa | Minuet en Sol (Christian Petzold, 1725) · The Way You Look Tonight (Dorothy Fields, 1936) · Have You Met Miss Jones? (Richard Rodgers, 1937) · Flintstones Theme (Hoyt Curtin, 1961) · Love Will Keep You Warm (Swan Lee, 2004)                |
| 6ta menor | Forêts paisibles (Jean-Philippe Rameau, 1735) · Chega de Saudade (Antonio Carlos Jobim, 1957) · Love Story Theme (Francis Lai, 1970) · You're Everything (Chick Corea, 1973)                                                                   |
| 6ta mayor | Nobody Knows the Trouble I've Seen (canción folk) · A Weaver of Dreams (Nat King Cole, 1925) · The Music of the Night (Andrew L. Webber, 1986) · Man in the Mirror – Coro (Michael Jackson, 1988) · No Surprises (Radiohead, 1997)           |
| 7ma menor | An American in Paris (George Gershwin, 1951) · Watermelon Man (Herbie Hancock, 1962) · Lady Jane – Coro (Rolling Stones, 1966)                                                                                                                  |
| 7ma mayor | I Love You (Cole Porter, 1944)                                                                                                                                                                                                                     |
| 8va justa | Willow Weep For Me (Ann Ronell, 1932) · Doogie Howser Theme (Mike Post, 1989) · Todos los días un poco (León Gieco, 1993) · To Zanarkand (Uematsu, 2002)                                                                                      |
