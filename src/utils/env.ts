/**
 * Whether the consuming app runs in development mode. Use this for dev-only warnings.
 *
 * `import.meta.env.DEV` doesn't work in a library: Vite replaces it with `false` when building `dist`,
 * so the warnings would be stripped before consumers ever see them. The literal `process.env.NODE_ENV`
 * is left untouched by the library build and replaced by the consumer's bundler instead.
 * Without a bundler (e.g. the UMD build in a script tag) `process` doesn't exist, hence the try/catch.
 */
declare const process: { env: { NODE_ENV?: string } }

export function isDev(): boolean {
    try {
        return process.env.NODE_ENV !== 'production'
    }
    catch {
        return false
    }
}
