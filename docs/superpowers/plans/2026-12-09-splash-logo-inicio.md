# Pantalla de entrada con el logo animado — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Al entrar a hinko.co por el inicio, un velo navy a pantalla completa arma el logo de HINKO pieza por pieza (~2 s) y se desvanece.

**Architecture:** Un script en línea en el `<head>` de `index.html` decide antes de pintar y pone `html.intro`. Todo lo visual vive en CSS bajo `html.intro`. `site.js` marca la sesión en todas las páginas y retira el velo (por tiempo o al saltarlo). Sin JS no hay velo.

**Tech Stack:** HTML/CSS/JS estático, sin build (Vercel Static). Sin dependencias nuevas.

**Spec:** `docs/superpowers/specs/2026-12-09-splash-logo-inicio-design.md`

## Global Constraints

- Solo `index.html`, `site.css`, `site.js` (más `.claude/launch.json` para probar en local). Las páginas de servicio no se tocan.
- Clave de sesión: `sessionStorage['hk_intro']='1'`; la pone `site.js` en **todas** las páginas.
- Clase en `<html>`: `intro` (activa) → `intro-fin` (saliendo, 0,5 s) → ninguna.
- Colores de `brand.css`: velo `var(--navy)` a opacidad ≈ .92; letras `var(--paper)`; chevrón y línea `var(--gold)`.
- Duración total ≈ 2,1 s; salida arranca a 1,6 s; tope fijo, no espera a la foto.
- No sale con `prefers-reduced-motion: reduce`.
- Sin eventos de analítica nuevos.

## Review Focus

- Entrar por una página de servicio y luego ir al inicio → **no** sale (la sesión ya quedó marcada).
- Recargar el inicio en la misma pestaña → no sale otra vez.
- Aviso de cookies pendiente → no se ve durante el velo; aparece al terminar.
- Saltar con clic/tecla/rueda en el primer instante → el velo sale de inmediato y el scroll queda libre.
- Celular 375 px → el logo cabe (≤ 60 vw) y no se corta "INGENIERÍA".

---

### Task 1: Velo y logo animado en el inicio

**Files:**
- Modify: `index.html` (`<head>`: script en línea justo después de `<meta name="viewport">`; `<body>`: el velo justo después del `<noscript>` de GTM)
- Modify: `site.css` (bloque nuevo `/* pantalla de entrada */` al final)
- Modify: `site.js` (bloque nuevo `/* ---------- pantalla de entrada ---------- */` antes de "aviso de cookies")
- Create: `.claude/launch.json` (servidor estático local para probar)

**Interfaces:**
- Produces: `#intro` (div `aria-hidden="true"`, hijo de `body`) con un `<svg class="intro-logo" viewBox="0 0 4735 1303">` cuyas piezas llevan clases `l-h l-i l-n l-o` (letras), `l-k` (chevrón), `l-line` (línea), `l-sub` (texto "INGENIERÍA").

- [ ] **Step 1: Script del `<head>`** — agrega `intro` a `<html>` solo si `location.pathname` es `/`, `/index` o `/index.html`, `sessionStorage.hk_intro` no existe y no hay `prefers-reduced-motion: reduce`. Todo dentro de `try{}`. No escribe la clave (eso lo hace site.js).

- [ ] **Step 2: SVG del logo** — reconstruir de `assets/logo-knockout.png` (4735×1303): H, I, N, O como `rect`/`path` en papel; chevrón `l-k` y línea `l-line` (rect delgado de lado a lado) en dorado; "INGENIERÍA" como `<text>` Archivo 500, letter-spacing amplio, centrado. Fidelidad visual, no al píxel.

- [ ] **Step 3: CSS** — `#intro{display:none}`; `html.intro #intro{display:grid;place-items:center;position:fixed;inset:0;z-index:100;background:rgba(0,28,56,.92)}`; `html.intro body{overflow:hidden}`; `html.intro .ckbar{display:none}`. Logo `width:min(60vw,420px)`. Keyframes: letras suben 24 px + fade escalonadas 0,2 / 0,3 / 0,4 / 0,5 s (dur .45 s); `l-k` desde +40 % X con rebote leve a 0,5 s (.4 s); `l-line` `transform:scaleX(0→1)` origen izquierda a 0,8 s (.4 s); `l-sub` fade a 1,1 s (.3 s). `html.intro-fin #intro`: opacity→0 en .5 s y `.intro-logo` scale(1.06).

- [ ] **Step 4: JS** — siempre: `sessionStorage.setItem('hk_intro','1')` (en try). Si `html.intro`: a los 1600 ms o al primer `pointerdown`/`keydown`/`wheel`/`touchstart` (lo que ocurra antes, una sola vez) → cambia `intro`→`intro-fin`; 500 ms después quita `intro-fin` y retira `#intro` del DOM.

- [ ] **Step 5: Verificar en el navegador local** (`preview_start` con `.claude/launch.json`, `python3 -m http.server 4321`):
  - pestaña nueva en `/` → velo y animación; a ~2,1 s `#intro` ya no existe y `document.documentElement.className` no tiene `intro`.
  - recargar `/` → sin velo.
  - `sessionStorage.clear()`, abrir `/mantenimiento-integral`, luego `/` → sin velo.
  - `sessionStorage.clear()` + `localStorage.removeItem('hk_cookies')`, abrir `/` → `.ckbar` oculta durante el velo y visible al terminar.
  - clic a los 0,3 s → velo fuera en ≤ 0,5 s; `getComputedStyle(document.body).overflow` ≠ `hidden`.
  - `resize_window` mobile 375×812 → logo completo dentro de la pantalla.
  - consola sin errores.

- [ ] **Step 6: Commit**

```bash
git add index.html site.css site.js .claude/launch.json
git commit -m "feat(inicio): pantalla de entrada con el logo de HINKO animado"
```
