import { defineConfig } from 'vite'
export default defineConfig({
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'styles' },
    rolldownOptions: {
      external: id => /^(react(?:-dom)?|@base-ui\/react)(\/|$)/.test(id),
      output: { banner: "'use client';" },
    },
  },
})
