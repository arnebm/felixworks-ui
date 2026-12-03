import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

export default defineConfig({
    plugins: [
        vue(),
        dts({
            tsconfigPath: './tsconfig.app.json',
            entryRoot: 'src',
            include: ['src', 'env.d.ts', 'vue-shims.d.ts'],
            compilerOptions: { rootDir: 'src' },
            exclude: ['src/**/*.stories.ts', 'src/**/__tests__/**', 'src/storybook/**'],
        }),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
        dedupe: ['vue'],
    },
    build: {
        lib: {
            entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
            name: 'FelixworksUI',
            fileName: 'felixworks-ui',
            cssFileName: 'felixworks-ui',
        },
        rollupOptions: {
            external: ['vue', /^bootstrap/, /^@phosphor-icons\/web/],
            output: {
                globals: {
                    vue: 'Vue',
                    bootstrap: 'bootstrap',
                },
            },
        },
    },
})
