import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

export default defineConfig({
  base: './',
  build: { outDir: 'docs', license: { fileName: 'licenses.txt' } },
  plugins: [{
    name: 'ruff-worker-license',
    apply: 'build',
    generateBundle() {
      const license = new URL('./node_modules/@astral-sh/ruff-wasm-web/LICENSE', import.meta.url)
      this.emitFile({type:'asset', fileName:'licenses/ruff.txt', source:readFileSync(license, 'utf8')})
    }
  }]
})
