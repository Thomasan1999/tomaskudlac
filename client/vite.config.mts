import { portfolio } from './build/portfolio';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import * as path from 'path';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    build: {
        outDir: path.resolve(import.meta.dirname, '../server/public'),
    },
    plugins: [
        vue(),
        portfolio(),
        VitePWA({
            manifest: false,
            // A single precached PHP response would show the wrong language on later visits.
            workbox: {
                navigateFallback: null,
                globIgnores: ['**/*.html'],
                runtimeCaching: [
                    {
                        urlPattern: ({ request, sameOrigin, url }) =>
                            sameOrigin &&
                            request.mode === 'navigate' &&
                            ['/', '/en/', '/cz/', '/sk/'].includes(url.pathname),
                        handler: 'NetworkFirst',
                        options: { cacheName: 'portfolio-pages', expiration: { maxEntries: 8 } },
                    },
                ],
            },
        }),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, './src'),
        },
    },
    server: {
        port: 8082,
        // The coverage run writes its lcov report while the dev server the e2e tests use is up, and every written
        // file would otherwise trigger a full page reload underneath them.
        watch: {
            ignored: ['**/coverage/**'],
        },
    },
});
