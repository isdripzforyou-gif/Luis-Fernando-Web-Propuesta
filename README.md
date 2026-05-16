# LF Studio — Sitio Web

Landing page para estudio de arquitectura y diseño. Inspirado en Gensler.com.

## Stack

HTML5 · CSS3 (Custom Properties) · JavaScript vanilla (ES5/ES6)

## Estructura

```
/
├── index.html              # Página principal (11 secciones + efecto sticky)
├── favicon.svg             # Favicon SVG inline (LF)
├── robots.txt              # Directivas para motores de búsqueda
├── sitemap.xml             # Mapa del sitio (6 URLs)
├── css/
│   ├── styles.css          # Variables, reset, utilidades, animaciones
│   ├── styles.min.css      # ← versión minificada (producción)
│   ├── sections.css        # Estilos de cada sección (navbar → footer)
│   ├── sections.min.css    # ← versión minificada (producción)
│   ├── responsive.css      # Media queries (1024px, 768px, 480px)
│   └── responsive.min.css  # ← versión minificada (producción)
├── js/
│   ├── main.js             # 13 módulos IIFE (source)
│   └── main.min.js         # ← versión minificada (producción)
├── assets/
│   ├── images/             # Imágenes locales (actualmente: URLs Unsplash/Pexels)
│   └── icons/
└── README.md
```

## Correr en local

Usar Live Server (VS Code) o cualquier servidor estático:

```bash
npx live-server --port=5500
```

Abrir: `http://127.0.0.1:5500`

> El HTML referencia los archivos `.min` en producción. Para desarrollo, cambiar
> las referencias en `<head>` a los archivos sin `.min`.

## Secciones

| # | Sección | Descripción |
|---|---------|-------------|
| 1 | **Navbar** | Fija, glassmorphism, hamburger en móvil |
| 2 | **Hero** | Video a pantalla completa, parallax, fade-up |
| 3 | **Artículo Destacado** | Efecto sticky-scroll con fade proporcional al scroll |
| 4 | **Stats** | Contadores animados con easeOutCubic |
| 5 | **Proyectos** | Grid 2×3 con filtros por categoría |
| 6 | **Nosotros** | Split layout texto + imagen + stats |
| 7 | **Servicios** | Grid 3×2 con hover animado |
| 8 | **Investigación** | 3 cards (1 featured + 2 medianas) |
| 9 | **Quote Banner** | Imagen panorámica con cita |
| 10 | **Contacto** | Split layout con datos de contacto |
| 11 | **Footer** | 4 columnas + newsletter |

## Módulos JS (`js/main.js`)

| Módulo | Función |
|--------|---------|
| `initNavbar` | Scroll `.scrolled`, hamburger, Escape key |
| `initSmoothScroll` | Scroll suave con offset del navbar |
| `initReveal` | IntersectionObserver para `.reveal` con stagger |
| `initHeroFadeUp` | Animación escalonada del hero al cargar |
| `initHeroParallax` | Parallax del video hero |
| `initCounters` | Animación de cifras con rAF y easeOutCubic |
| `initActiveNavLink` | Resalta el link de la sección visible |
| `initNewsletter` | Validación de email y feedback visual |
| `initProjectFilters` | Filtros de proyectos con fade |
| `initFooterYear` | Año dinámico en el footer |
| `initScrollTop` | Botón de regreso al inicio |
| `initCustomCursor` | Cursor personalizado (solo desktop) |
| `initFeaturedArticle` | Sticky-scroll fade del artículo destacado |

## SEO

- Meta description, keywords, robots, canonical
- Open Graph (7 propiedades) + Twitter Card
- Schema.org `ArchitectureFirm` (JSON-LD)
- `sitemap.xml` y `robots.txt`
