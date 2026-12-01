import { fileURLToPath, URL } from 'node:url'
import { defineConfig, configDefaults } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
    plugins: [
        vue(),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    test: {
        environment: 'jsdom',
        exclude: [...configDefaults.exclude, 'e2e/**'],
        root: fileURLToPath(new URL('./', import.meta.url)),
        // TODO: Should we use Europe/Amsterdam and nl_NL locale to match production?
        // Currently using UTC/en_US for consistent test results across environments.
        env: {
            TZ: 'UTC',
            LANG: 'en_US.UTF-8',
        },
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html', 'lcov'],
            reportsDirectory: './coverage/unit',
            include: ['src/**/*.{ts,vue}'],
            exclude: ['src/**/*.d.ts', 'src/**/*.stories.ts'],
        },
    },
})
