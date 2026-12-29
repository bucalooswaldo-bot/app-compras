# Competición de escape room

Juego aparte de Menuda; solo comparte la web y el proyecto de Supabase.

- `index.html?j=CLAVE`: enlace personal de cada jugador. `anfitrion.html?o=CLAVE`: panel de quien organiza.
- `motor.js`: motor común. `salas/*.js`: cada historia, con sus códigos, textos y pistas al principio. Si cambias un código, cambia también las soluciones de `anfitrion.html`.
- Datos: esquema `escape_room` y funciones `public.escape_*` (migración `0022`, que explica cómo borrarlo todo).
- Las claves de los enlaces solo están en la base de datos. No las escribas en el repositorio.
- `img/`: fotos hechas con Magnific. Cada sala tiene una foto de fondo y recortes que se superponen al abrir cosas; sus posiciones están en `FOTOS` (`motor.js`). Si cambias código o fotos, sube el número `?v=` de `index.html`.
- `libre.html` + `libre.js`: las mismas historias sin competición, para compartir con cualquiera. Usa `motor.js` pero no llama al servidor: el progreso queda en el navegador de cada persona.
- `premios.js` y `video/`: en el panel, la imagen de la clasificación y un mensaje para cada persona con la invitación y el vídeo del siguiente juego.
- Logos de Waldo's Dream: `img/waldos-dream.jpg` (neón) es la vista previa de los enlaces, también en `escuela-dormida`; `img/sello.webp` (candado) sale dentro del juego.
