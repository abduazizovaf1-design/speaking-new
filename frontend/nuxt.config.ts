// Speaking Do'st frontend. A single-page app: speech recognition and speech synthesis
// only exist in the browser, so server-side rendering is switched off.
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  ssr: false,
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  runtimeConfig: {
    public: {
      // Set NUXT_PUBLIC_API_BASE on Vercel to your FastAPI address, e.g. https://speaking-dost-api.onrender.com
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000',
    },
  },
  app: {
    head: {
      title: "Speaking Do'st",
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'Talk in English with Mia or Leo, your friendly AI speaking partners.' },
      ],
      link: [
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Inter:wght@400;500;600&display=swap',
        },
      ],
    },
  },
})
