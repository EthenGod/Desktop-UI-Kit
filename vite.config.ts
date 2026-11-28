import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    outDir: 'preview-dist',
    modulePreload: false,
    assetsInlineLimit: () => true,
    license: true,
    // This entry runs entirely in the browser, including Base UI's client components.
    rolldownOptions: {
      checks: { moduleLevelDirective: false },
      output: { codeSplitting: false },
    },
  },
})
