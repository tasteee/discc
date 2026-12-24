import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
	base: mode === 'github-pages' ? process.env.GITHUB_PAGES_BASE_PATH || '/' : '/',
	build: { outDir: mode === 'github-pages' ? 'dist-github-pages' : 'dist' },
	plugins: [svelte()],
	server: { port: 5200 }
}))
