import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Páginas públicas e indexables. El resto (app y portal /status) no se indexa. */
const PUBLIC_PATHS = [
  '/login',
  '/legal/aviso-legal',
  '/legal/privacidad',
  '/legal/terminos',
  '/legal/cookies',
  '/legal/reembolsos',
  '/legal/proveedores',
  '/legal/derechos-de-autor',
  '/legal/licencias',
]

/**
 * Genera robots.txt y sitemap.xml en el build y vuelve absolutas las URLs
 * de la vista previa social. Requiere VITE_SITE_URL (p. ej.
 * https://app.fixflow.ec); sin ella no se genera sitemap (no se inventa
 * un dominio).
 */
function seoFiles(siteUrl: string | undefined): Plugin {
  const site = siteUrl?.replace(/\/+$/, '')
  return {
    name: 'fixflow-seo-files',
    apply: 'build',
    transformIndexHtml(html) {
      if (!site) return html
      return html
        .replace('content="/og-image.jpg"', `content="${site}/og-image.jpg"`)
        .replace(
          '<meta property="og:type"',
          `<link rel="canonical" href="${site}/login" />\n  <meta property="og:url" content="${site}/login" />\n  <meta property="og:type"`,
        )
    },
    generateBundle() {
      const robots = [
        'User-agent: *',
        'Allow: /',
        ...(site ? ['', `Sitemap: ${site}/sitemap.xml`] : []),
        '',
      ].join('\n')
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })

      if (!site) {
        this.warn('VITE_SITE_URL no está definida: se omite sitemap.xml y la URL canónica.')
        return
      }
      const today = new Date().toISOString().slice(0, 10)
      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...PUBLIC_PATHS.map(p => `  <url><loc>${site}${p}</loc><lastmod>${today}</lastmod></url>`),
        '</urlset>',
        '',
      ].join('\n')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      seoFiles(env.VITE_SITE_URL),
    ],
    build: {
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          // Solo lo que usa toda pantalla va en chunks compartidos. exceljs y
          // recharts quedan en los chunks de las pantallas que los usan
          // (carga diferida), para no descargarlos en el login.
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-supabase': ['@supabase/supabase-js'],
          },
        },
      },
    },
  }
})
