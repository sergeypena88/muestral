# Muestral — Sitio Web Astro + Cloudflare Pages (Colombia)

Arquitectura SEO + GEO/AEO para **Muestral** (`muestral.co`), construida con **Astro 5** (salida estática SSG), lista para desplegar en **Cloudflare Pages** con cero *cold starts* y HTML 100% pre-renderizado para Googlebot, Google AI Mode, OAI-SearchBot (ChatGPT Search) y PerplexityBot.

## Comandos locales

```bash
npm install
npm run dev            # Desarrollo en http://localhost:4321
npm run build          # Compila el sitio estático + sitemap en ./dist
npm run preview        # Previsualiza la compilación en http://localhost:4321
npm run indexnow       # Envía las URLs de dist/sitemap-index.xml a IndexNow
npm run indexnow:live  # Envía las URLs del sitemap en vivo (https://muestral.co/sitemap-index.xml)
```

## Indexación en tiempo real (IndexNow)

- **Clave pública:** `public/a7569bd51a93e31d3b8d122f4916aca4.txt` (servida en `https://muestral.co/a7569bd51a93e31d3b8d122f4916aca4.txt`).
- **Envío automático tras deploy:** `.github/workflows/indexnow.yml` espera el despliegue de Cloudflare Pages en `main`, verifica la clave en vivo y notifica las URLs a `https://api.indexnow.org/indexnow` (Bing, Yandex, Naver, Seznam y Yep).
- **Envío puntual desde terminal:** `npm run indexnow -- /blog/nuevo-articulo/` (acepta `--dry-run`, `--wait` y `--endpoint https://www.bing.com/indexnow`).
- **Cloudflare Crawler Hints:** activado en la zona `muestral.co` como capa adicional de señalización IndexNow en edge.

## Estructura de rutas SEO/GEO

- `/` — Inicio (Hero con demo de 3 tabs, 4 principios, *Cómo funciona* sincronizado, Industrias prioritarias, *Cómo se construye*, Evidencia, Recursos, Modalidades, FAQ)
- `/validacion/` — Reporte técnico auditable DANE EM 2025 × Camacol × Asobancaria
- `/industrias/constructoras/` — Vertical Constructoras (VIS / No VIS, cuota inicial, precio/m²)
- `/industrias/agencias-de-publicidad-y-marketing/` — Vertical Agencias de publicidad y marketing
- `/cobertura-colombia/` — Calibración DANE, estratos 1–6 y estado por ciudad
- `/precios/` — Modalidades (*Full Service* y *Self-Service*), entregables y alcance
- `/herramientas/` — Estimador interactivo de tiempo y ahorro (tradicional vs. flujo híbrido)
- `/estudios/` — Estudios abiertos y benchmarks en HTML
- `/comparativas/` — Guías BOFU (*vs. encuestas tradicionales*, *vs. ChatGPT*)
- `/blog/` — Content Collection en `src/content/blog/*.md`
- `/glosario/` — Content Collection en `src/content/glosario/*.md` (`DefinedTermSet` + filtro vivo)
- `/privacidad/` — Política de datos y Ley 1581 de 2012
- `/robots.txt`, `/llms.txt`, `/sitemap-index.xml`, `/_headers`

## Despliegue en Cloudflare Pages

### Opción A: Vía GitHub (recomendada)
1. Crea un repositorio vacío en GitHub (ej. `muestral-web`).
2. Conecta y sube este repositorio:
   ```bash
   git remote add origin git@github.com:<tu-org-o-usuario>/muestral-web.git
   git push -u origin main
   ```
3. En **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Conecta tu dominio personalizado (`muestral.co`) y verifica en **Google Search Console** enviando `https://muestral.co/sitemap-index.xml`.

### Opción B: Deploy directo con Wrangler
```bash
npm run build
npx wrangler pages deploy dist --project-name muestral-web
```
