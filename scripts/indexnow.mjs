#!/usr/bin/env node
/**
 * Envío de URLs de Muestral (muestral.co) al protocolo IndexNow
 * (Bing, Yandex, Naver, Seznam, Yep y buscadores participantes).
 *
 * Uso:
 *   npm run indexnow                        # Lee dist/sitemap-index.xml y envía todas las URLs
 *   npm run indexnow -- --live              # Lee https://muestral.co/sitemap-index.xml en vivo
 *   npm run indexnow -- --dry-run           # Muestra el payload sin enviarlo
 *   npm run indexnow -- --wait              # Verifica que la clave esté publicada antes de enviar
 *   npm run indexnow -- /blog/mi-post/      # Envía una o varias URLs/rutas específicas
 *
 * Variables de entorno opcionales:
 *   INDEXNOW_KEY       Clave manual (por defecto se detecta desde public/<clave>.txt)
 *   INDEXNOW_ENDPOINT  Endpoint alternativo (por defecto https://api.indexnow.org/indexnow)
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, '..');
const PUBLIC_DIR = join(ROOT_DIR, 'public');
const DIST_DIR = join(ROOT_DIR, 'dist');

const SITE_ORIGIN = 'https://muestral.co';
const SITE_HOST = 'muestral.co';
const DEFAULT_ENDPOINT = process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/indexnow';
const MAX_URLS_PER_BATCH = 10_000;

function parseArgs(argv) {
  const opts = {
    live: false,
    dryRun: false,
    wait: false,
    endpoint: DEFAULT_ENDPOINT,
    urls: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--live') {
      opts.live = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--wait') {
      opts.wait = true;
    } else if (arg === '--endpoint' && argv[i + 1]) {
      opts.endpoint = argv[++i];
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else if (!arg.startsWith('-')) {
      opts.urls.push(arg);
    } else {
      throw new Error(`Opción desconocida: ${arg}`);
    }
  }

  return opts;
}

function printHelp() {
  console.log(`IndexNow — Muestral (${SITE_HOST})

Uso:
  node scripts/indexnow.mjs [opciones] [url_o_ruta ...]

Opciones:
  --live              Lee el sitemap directamente desde ${SITE_ORIGIN}/sitemap-index.xml
  --wait              Espera y verifica que ${SITE_ORIGIN}/<clave>.txt responda HTTP 200
  --dry-run           Imprime el payload JSON sin realizar peticiones POST
  --endpoint <url>    Endpoint IndexNow (por defecto: ${DEFAULT_ENDPOINT})
  -h, --help          Muestra esta ayuda
`);
}

function discoverKey() {
  if (process.env.INDEXNOW_KEY) {
    return process.env.INDEXNOW_KEY.trim();
  }

  const candidates = readdirSync(PUBLIC_DIR).filter((name) =>
    /^[0-9a-f]{8,128}\.txt$/i.test(name),
  );

  for (const file of candidates) {
    const stem = file.slice(0, -4);
    const content = readFileSync(join(PUBLIC_DIR, file), 'utf8').trim();
    if (content === stem) {
      return stem;
    }
  }

  throw new Error(
    `No se encontró un archivo de clave IndexNow válido en ${PUBLIC_DIR} (esperado: <clave-hex>.txt con la clave exacta).`,
  );
}

function extractXmlLocs(xml) {
  const locs = [];
  const regex = /<loc>([^<]+)<\/loc>/gi;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    locs.push(match[1].trim());
  }
  return locs;
}

function normalizeUrl(input) {
  const raw = input.trim();
  if (!raw) return null;

  let parsed;
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    parsed = new URL(raw);
  } else {
    const pathWithSlash = raw.startsWith('/') ? raw : `/${raw}`;
    parsed = new URL(pathWithSlash, SITE_ORIGIN);
  }

  if (parsed.hostname !== SITE_HOST) {
    throw new Error(
      `La URL "${parsed.href}" no pertenece al host "${SITE_HOST}". IndexNow requiere que todas las URLs coincidan con el host.`,
    );
  }

  parsed.protocol = 'https:';
  return parsed.href;
}

function loadUrlsFromLocalDist() {
  const indexPath = join(DIST_DIR, 'sitemap-index.xml');
  if (!existsSync(indexPath)) {
    throw new Error(
      `No se encontró ${indexPath}. Ejecuta primero "npm run build" o usa "--live".`,
    );
  }

  const indexXml = readFileSync(indexPath, 'utf8');
  const childSitemaps = extractXmlLocs(indexXml);
  const urls = [];

  for (const sitemapUrl of childSitemaps) {
    const pathname = new URL(sitemapUrl).pathname.replace(/^\/+/, '');
    const localPath = join(DIST_DIR, pathname);
    if (!existsSync(localPath)) {
      throw new Error(`No se encontró el sitemap hijo esperado: ${localPath}`);
    }
    const xml = readFileSync(localPath, 'utf8');
    urls.push(...extractXmlLocs(xml));
  }

  return urls;
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Muestral-IndexNow/1.0 (+https://muestral.co)' },
  });
  if (!res.ok) {
    throw new Error(`Error HTTP ${res.status} al consultar ${url}`);
  }
  return res.text();
}

async function loadUrlsFromLiveSitemap() {
  const indexUrl = `${SITE_ORIGIN}/sitemap-index.xml`;
  const indexXml = await fetchText(indexUrl);
  const childSitemaps = extractXmlLocs(indexXml);

  if (childSitemaps.length === 0) {
    throw new Error(`No se encontraron sitemaps hijos en ${indexUrl}`);
  }

  const urls = [];
  for (const sitemapUrl of childSitemaps) {
    const xml = await fetchText(sitemapUrl);
    urls.push(...extractXmlLocs(xml));
  }

  return urls;
}

async function waitForKeyFile(keyLocation, expectedKey, maxAttempts = 12, delayMs = 10_000) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(keyLocation, {
        cache: 'no-store',
        headers: { 'User-Agent': 'Muestral-IndexNow/1.0 (+https://muestral.co)' },
      });
      if (res.ok) {
        const body = (await res.text()).trim();
        if (body === expectedKey) {
          console.log(`✓ Clave verificada en vivo: ${keyLocation}`);
          return;
        }
        console.log(
          `[intento ${attempt}/${maxAttempts}] Contenido inesperado en ${keyLocation}; reintentando...`,
        );
      } else {
        console.log(
          `[intento ${attempt}/${maxAttempts}] ${keyLocation} respondió HTTP ${res.status}; reintentando...`,
        );
      }
    } catch (err) {
      console.log(
        `[intento ${attempt}/${maxAttempts}] Error de red consultando ${keyLocation}: ${err.message}`,
      );
    }

    if (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  throw new Error(
    `La clave no pudo verificarse en ${keyLocation} tras ${maxAttempts} intentos.`,
  );
}

function describeStatus(status) {
  switch (status) {
    case 200:
      return 'OK — URLs recibidas y clave verificada por IndexNow.';
    case 202:
      return 'Accepted — URLs recibidas; verificación de clave en cola (normal en el primer envío).';
    case 400:
      return 'Bad Request — formato de solicitud inválido.';
    case 403:
      return 'Forbidden — clave inválida o no accesible en keyLocation.';
    case 422:
      return 'Unprocessable Entity — las URLs no coinciden con el host o tienen formato inválido.';
    case 429:
      return 'Too Many Requests — límite de tasa alcanzado; reintentar más tarde.';
    default:
      return `Código HTTP ${status}.`;
  }
}

async function submitBatch(endpoint, payload) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'User-Agent': 'Muestral-IndexNow/1.0 (+https://muestral.co)',
    },
    body: JSON.stringify(payload),
  });

  const text = (await res.text()).trim();
  console.log(`→ POST ${endpoint} (${payload.urlList.length} URLs): HTTP ${res.status} — ${describeStatus(res.status)}`);
  if (text) {
    console.log(`  Respuesta: ${text}`);
  }

  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow devolvió HTTP ${res.status}: ${describeStatus(res.status)}`);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const key = discoverKey();
  const keyLocation = `${SITE_ORIGIN}/${key}.txt`;

  let rawUrls;
  if (opts.urls.length > 0) {
    rawUrls = opts.urls;
  } else if (opts.live) {
    rawUrls = await loadUrlsFromLiveSitemap();
  } else {
    rawUrls = loadUrlsFromLocalDist();
  }

  const urlList = [...new Set(rawUrls.map(normalizeUrl).filter(Boolean))];
  if (urlList.length === 0) {
    throw new Error('No hay URLs válidas para enviar.');
  }

  const batches = [];
  for (let i = 0; i < urlList.length; i += MAX_URLS_PER_BATCH) {
    batches.push({
      host: SITE_HOST,
      key,
      keyLocation,
      urlList: urlList.slice(i, i + MAX_URLS_PER_BATCH),
    });
  }

  if (opts.dryRun) {
    console.log(`Modo --dry-run (endpoint: ${opts.endpoint})`);
    for (const batch of batches) {
      console.log(JSON.stringify(batch, null, 2));
    }
    return;
  }

  if (opts.wait) {
    await waitForKeyFile(keyLocation, key);
  }

  for (const batch of batches) {
    await submitBatch(opts.endpoint, batch);
  }
}

main().catch((err) => {
  console.error(`✗ Error IndexNow: ${err.message}`);
  process.exit(1);
});
