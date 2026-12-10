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

export default defineConfig({
  plugins: [react(), contentSecurityPolicy],
  base: '/Portfolio/',
  // Emit every asset as a file: inlined data: URLs (small font subsets) would
  // be blocked by font-src 'self'.
  build: { assetsInlineLimit: 0 },
})
