import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Content Security Policy for the built site. GitHub Pages cannot send headers,
// so it ships as a <meta> tag (frame-ancestors and report-uri are ignored there).
// Only the YouTube walkthroughs (privacy-enhanced, loaded on click) are external.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: https://i.ytimg.com",
  "font-src 'self'",
  "connect-src 'self'",
  'frame-src https://www.youtube-nocookie.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  'upgrade-insecure-requests',
].join('; ')

// Added at build time only: the dev server relies on inline scripts and styles.
const contentSecurityPolicy = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml() {
    return [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: csp },
        injectTo: 'head-prepend',
      },
    ]
  },
}

// The router links home as "/Portfolio" (no trailing slash). Vite's dev and
// preview servers only serve "/Portfolio/", so refreshing the home page showed
// "did you mean to visit /Portfolio/?". Redirect it instead. (GitHub Pages
// already redirects the folder itself.)
const redirect = (req, res, next) => {
  if (req.url === '/Portfolio' || req.url.startsWith('/Portfolio?') || req.url.startsWith('/Portfolio#')) {
    res.statusCode = 301
    res.setHeader('Location', req.url.replace('/Portfolio', '/Portfolio/'))
    res.end()
    return
  }
  next()
}
const trailingSlash = {
  name: 'base-trailing-slash',
  configureServer(server) {
    server.middlewares.use(redirect)
  },
  configurePreviewServer(server) {
    server.middlewares.use(redirect)
  },
}

// Images and videos of unfinished posts never reach the published files.
const noDraftMedia = {
  name: 'no-draft-media',
  apply: 'build',
  generateBundle(_, bundle) {
    for (const [name, file] of Object.entries(bundle)) {
      if (file.originalFileNames?.some((path) => path.includes('src/blog/drafts/'))) delete bundle[name]
    }
  },
}

export default defineConfig({
  plugins: [react(), contentSecurityPolicy, trailingSlash, noDraftMedia],
  base: '/Portfolio/',
  // Emit every asset as a file: inlined data: URLs (small font subsets) would
  // be blocked by font-src 'self'.
  build: { assetsInlineLimit: 0 },
})
