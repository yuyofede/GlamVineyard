# Glam Vineyard — landing page

Landing estática para **Glam Vineyard**, un viñedo familiar en Lillesand (Agder, Noruega).
HTML/CSS/JS escritos a mano, sin build ni dependencias, siguiendo el patrón del resto del repo.

- Noruego bokmål: `index.html`
- Inglés: `en/index.html`
- Comparten hoja de estilos (`css/style.css`), script (`js/main.js`) e imágenes (`assets/`).

## Vista previa

Desde esta carpeta:

```sh
python3 -m http.server 8000
# http://localhost:8000/
# http://localhost:8000/en/
```

No hay build, gestor de paquetes ni tests. Los cambios se verifican en el navegador.

## Estructura

```
glam-vineyard/
├── index.html          # portada en noruego
├── en/index.html       # portada en inglés
├── css/style.css       # todo el estilo; tokens de diseño al principio
├── js/main.js          # menú, loader de logotipo, animaciones de scroll y formulario
├── assets/
│   ├── fonts/          # Cormorant Garamond + Inter (WOFF2, subset latin)
│   ├── img/            # WebP/PNG optimizados que usa la página + `logo-draw.svg`
│   └── src/            # originales de trabajo (no desplegar)
├── robots.txt
└── sitemap.xml
```

Las páginas no usan plantillas: cabecera, pie y secciones están duplicados en los dos HTML.
Si cambias algo en una, replica el cambio en la otra.

## Diseño

- Tipografía: Cormorant Garamond (display) e Inter (texto), autoalojadas en `assets/fonts/`.
- Paleta: verde bosque profundo, crema, oro latón y burdeos, tomada del logo real.
- Sin frameworks. `js/main.js` es vanilla y todo es mejora progresiva.
- Accesibilidad: enlace «saltar al contenido», foco visible, `prefers-reduced-motion`,
  secciones semánticas y etiquetas de formulario.

## Contenido: datos reales y placeholders

Verificado en los canales oficiales de Glam Vineyard (Facebook/Instagram):

- Nombre, ubicación (Lillesand, Agder), explotación familiar
- Teléfono de Ingrid Liv: **906 30 073**
- Variedades Solaris, Muscaris, Cabernet Blanc, Souvignier Gris, Bolero, Léon Millot y
  Frühburgunder
- Vino a **150 kr por botella**, solo por contacto directo
- Instagram `@glam_vineyard` y página de Facebook
- 20 manzanos, viaje de estudios a Alemania y asesoramiento de enólogos experimentados
- Fundación en **2023** («ETAB. 2023» en el logotipo oficial y «Startup: 2023» en Instagram)
- Nombre completo de la finca: **Glamsland Vingård**

**Placeholders — confirmar antes de publicar:**

| Campo | Estado |
| --- | --- |
| Email `post@glamvineyard.no` | Sin verificar. El dominio responde, pero la dirección es supuesta. |
| Dirección exacta | Omitida a propósito; solo «Lillesand, Agder». Se dan indicaciones al reservar. |
| Coordenadas `58.2494, 8.3773` | Centro de Lillesand, no la finca real. |
| Precios/duración de visitas | No publicados; el texto dice «etter avtale» (con cita previa). |
| Horario | Sin horario fijo; solo con cita previa. |

## Formulario

`#booking-form` usa `mailto:` desde `js/main.js`: no hay servidor. Al enviar, se abre el
cliente de correo del visitante con el mensaje ya rellenado. No se guarda ni se envía nada
desde la web.

Para una bandeja real hay que conectarlo a un servicio (Formspree, Netlify Forms, función
de Vercel) o a PHP en un hosting que lo soporte. Habría que actualizar `action`, `method`,
`data-mailto` y la lógica de `js/main.js`. El campo trampa (`name="company"`) sirve como
filtro antispam básico.

## Imágenes

| Archivo | Origen | Nota |
| --- | --- | --- |
| `logo.png`, `logo-mark.png`, `logo-word.png`, `icon-*.png` | Glam Vineyard (Instagram) | Logotipo oficial «GLAM / Glamsland Vingård», recortado y convertido a fondo transparente. En la cabecera se usa el emblema (`logo-mark.png`) junto al lettering real (`logo-word.png`); en el pie, el logotipo completo. |
| `logo-draw.svg` | Glam Vineyard (trazado a partir del logotipo oficial) | Contornos para la animación del loader (`data-ll-delay` por contorno). |
| `beskjaering.webp` | Glam Vineyard (Facebook) | Foto real, recortada bajo un rótulo de texto. |
| `vinter.webp` | Glam Vineyard (Facebook) | Foto real; recortada para quitar una botella de otra marca. |
| `hero.webp` | Winniepix, Wikimedia Commons | **Sustituta temporal.** CC BY 2.0. |
| `innhosting.webp` | W.carter, Wikimedia Commons | **Sustituta temporal** (Chateaux Luna). CC0. |

Los créditos están en el pie de ambas páginas. Al cambiar a fotos propias, actualiza los
`<figcaption>`/pie, `og:image` y los atributos `width`/`height`. `assets/src/` son archivos
de trabajo y no deben subirse al despliegue.

## Animación: loader del logotipo

Pantalla de carga (`logo-stage logo-stage--boot`) reproducida al cargar la home (NO y EN), antes de
la introducción. Al final del fade se retira del DOM y se libera el scroll.

- Contornos dibujados con `stroke-dashoffset` (trazo → relleno → pausa → reinicio), ciclo
  5600 ms: trazo 2650 ms con easing `0.5 − 0.5·cos(π·v)`, crossfade 3100→3800 ms, hold 3800→5000 ms,
  fundido final 5000→5600 ms. El trazo usa el oro del logo (`--gold`).
- Los 72 contornos se ordenan por bloque (emblema, lettering, texto) con delays escalonados.
- Fallback: si falla la carga del raster (`assets/img/logo.png`), se muestra el outline completo.
- Controles: Pause/Play (`data-ll-toggle`) y Replay (`data-ll-replay`) con foco visible; el estado
  se pausa con `IntersectionObserver` y `visibilitychange`, y responde a `prefers-reduced-motion`.
- Al finalizar, la pantalla se desvanece y se retira del DOM (`document.body` libera el scroll).

## SEO técnico

- `canonical` y `hreflang` (`nb`, `en`, `x-default`) apuntan a `https://glamvineyard.no/`.
  Hoy el dominio está vacío (índice LiteSpeed), así que confirma hosting/dominio antes de
  publicar. Si se despliega en Vercel u otro dominio, actualiza las URL en `index.html`,
  `en/index.html`, `sitemap.xml` y `robots.txt`.
- JSON-LD `Winery` con teléfono, localidad y `sameAs` a los perfiles sociales.
- Open Graph/Twitter con `og-image.jpg` (1200 × 630, generada desde la foto del hero).
- `sitemap.xml` y `robots.txt` en la raíz.

## Antes de publicar

1. Confirmar email, dirección exacta y, si existen, precios de visita.
2. Sustituir las dos fotos de Wikimedia por fotos propias y actualizar créditos.
3. Conectar el formulario a un receptor real o retirarlo en favor de teléfono/email.
4. Añadir política de privacidad si el formulario va a almacenar datos personales.
5. Probar en iPhone/Safari y con navegación por teclado.
6. Valorar analítica (Plausible/GA4) si se quiere medir.
# GlamVineyard
