# Pantalla de entrada con el logo animado (solo inicio)

Aprobado por el usuario el 2026-12-09.

## Intención

Al abrir hinko.co, una pantalla a pantalla completa con el logo de HINKO animado, al estilo de
hamburgoc.com (velo oscuro sobre la portada, el logo se arma pieza por pieza y el velo se desvanece).
Refuerza la marca en la "puerta de la casa" sin costarle contactos a la pauta de Google Ads.

## Metas, no-metas, anti-metas

- **Meta:** primera impresión de marca en el inicio, ~2 s, con azul marino y dorado de HINKO.
- **No-meta:** no es un indicador de carga real; no espera a que termine de bajar la foto.
- **Anti-metas:** que frene a quien llega de un anuncio; que tape el contenido para Google o sin
  JavaScript; que se repita en cada página; que pese (imágenes nuevas, librerías).

## Enfoques considerados

- **A. Animación propia en código (elegido).** El logo se redibuja como SVG en línea y se anima con
  CSS. Aparece al instante, ~2 KB, sin dependencias.
- B. Video o Lottie diseñado aparte: 200 KB–1 MB que hay que bajar antes de verlo; contradice el fin.
- C. Logo fijo que se desvanece: lo más simple, pierde el efecto que gustó.

## Decisiones

- **Dónde:** solo si la página de entrada de la visita es el inicio (`/` o `/index`). Una vez por
  sesión (`sessionStorage`). Las páginas de servicio (destino de Ads) nunca lo muestran; si alguien
  entra por una de ellas y luego va al inicio, tampoco sale.
- **Activación:** un script en línea en el `<head>` de `index.html` decide antes de pintar y pone la
  clase `intro` en `<html>`. El CSS solo muestra el velo bajo `html.intro`. Sin JS = página normal.
- **No sale** con `prefers-reduced-motion: reduce`.
- **Ritmo:** velo navy sólido · 0,2–0,8 s H, I, N, O suben escalonadas ·
  0,5–0,9 s el chevrón dorado entra desde la derecha con rebote leve · 0,8–1,2 s la línea dorada se
  traza de izquierda a derecha · 1,1–1,4 s "INGENIERÍA" · desde 2,0 s el logo crece levemente y se
  desvanece con el velo. Total ≈ 2,5 s; tope fijo. (Ajustado al probarlo: con salida a 1,6 s
  "INGENIERÍA" no alcanzaba a leerse, y con velo translúcido se veía el titular detrás.)
- **Portada del inicio sin foto** (pedido del usuario el mismo día): se quitó `img/edificio.jpg` del
  hero; queda el fondo navy con la cuadrícula y el chevrón. `og:image` sigue usando esa foto.
- **Saltar:** clic/toque, tecla o rueda cierran la animación de inmediato.
- **Scroll** bloqueado mientras está el velo.
- **Aviso de cookies:** aparece cuando termina la animación, no encima.
- **Logo:** SVG en línea reconstruido de `assets/logo-knockout.png` (H, I, N, O en papel, chevrón y
  línea en dorado, "INGENIERÍA" como texto). Ancho 60 vw en celular, máx. ~420 px.
- **Archivos:** `index.html`, `site.css`, `site.js`. Las demás páginas no cambian.
- **Analítica:** sin eventos nuevos.

## Queda al criterio de quien construye

Curvas de aceleración exactas y trazado fino del SVG.
