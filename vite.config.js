import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defaultClientConditions, defineConfig } from 'vite';

/**
 * Asset build for the plugin's admin surface.
 *
 * Two entries, both into assets/dist/ (gitignored, shipped in the zip):
 *
 *   portal-<hash>.js
 *              The merchant's screens, mounted on the plugin's page as
 *              <ffl-portal> (src/Admin/NativePortal.php). They are
 *              @fflmonkey/portal-sdk, compiled HERE from its TypeScript
 *              source, as wordpress-checkout compiles @fflmonkey/checkout-sdk:
 *              a dependency the plugin builds into its own zip, never a file
 *              fetched at runtime (core/docs/reference/widget-dependency.md,
 *              core/docs/reference/portal-sdk.md). Code-split: Home's map
 *              data and Inventory's grid load only when those screens open.
 *   admin.js   The old stub for the plugin's own stylesheet pipeline.
 *
 * FFL_PORTAL_SRC builds against a portal-sdk checkout instead of the installed
 * package, for working on both without publishing. On the command line only:
 * the build records which it used (assets/dist/build.json) and
 * bin/build-zip.sh refuses to package a local one.
 */
const portalSrc = process.env.FFL_PORTAL_SRC ? resolve(process.env.FFL_PORTAL_SRC) : null;

if (portalSrc && !existsSync(resolve(portalSrc, 'packages/element/src/index.ts'))) {
    throw new Error(`FFL_PORTAL_SRC=${portalSrc} is not a portal-sdk checkout (no packages/element/src/index.ts)`);
}

const portalAliases = portalSrc
    ? [
          { find: /^@fflmonkey\/portal-sdk\/core$/, replacement: resolve(portalSrc, 'packages/core/src/index.ts') },
          { find: /^@fflmonkey\/portal-sdk\/react$/, replacement: resolve(portalSrc, 'packages/react/src/index.ts') },
          { find: /^@fflmonkey\/portal-sdk$/, replacement: resolve(portalSrc, 'packages/element/src/index.ts') },
      ]
    : [];

/** Which portal-sdk source this build compiled, for bin/build-zip.sh. */
function provenance() {
    return {
        name: 'fflmonkey-portal-provenance',
        closeBundle() {
            const installed = resolve(process.cwd(), 'node_modules/@fflmonkey/portal-sdk/package.json');
            const version = existsSync(installed) ? JSON.parse(readFileSync(installed, 'utf8')).version : null;
            const out = resolve(process.cwd(), 'assets/dist');

            mkdirSync(out, { recursive: true });
            writeFileSync(
                resolve(out, 'build.json'),
                JSON.stringify({ mode: portalSrc ? 'local' : 'registry', path: portalSrc, portal: version }, null, 2) + '\n',
            );
        },
    };
}

/** AG Grid's Google Fonts loader, dropped: the grid uses the legacy theme, which never calls it. */
function withoutGridFontLoader() {
    const loader = /var loadGoogleFont = async \(font, nonce\) => \{[\s\S]*?\n\};\nvar googleFontsDomain = "[^"]*";/;

    return {
        name: 'fflmonkey-without-grid-font-loader',
        transform(code, id) {
            if (!id.includes('ag-grid-community') || !code.includes('googleFontsDomain')) {
                return null;
            }

            const stripped = code.replace(loader, 'var loadGoogleFont = async () => {};');

            if (stripped === code) {
                this.error('AG Grid changed its font loader: update withoutGridFontLoader() in vite.config.js');
            }

            return { code: stripped, map: null };
        },
    };
}

export default defineConfig({
    root: resolve(process.cwd(), 'assets/src'),
    base: '',
    plugins: [provenance(), withoutGridFontLoader()],
    // The screens are React with its own runtime, not wp.element: none of
    // this plugin's code uses WordPress's global React, and the package ships
    // no tsconfig for Vite to read a JSX mode from, so it is stated here.
    esbuild: { jsx: 'automatic', jsxImportSource: 'react' },
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    resolve: {
        // The package publishes source behind this condition and nothing else.
        conditions: ['fflmonkey-source', ...defaultClientConditions],
        // One copy each of everything that carries a React context: the
        // package's peers. Two of any of them is a provider the hooks cannot see.
        dedupe: ['react', 'react-dom', 'react-redux', '@reduxjs/toolkit', 'react-router-dom'],
        alias: portalAliases,
    },
    build: {
        outDir: resolve(process.cwd(), 'assets/dist'),
        emptyOutDir: true,
        manifest: true,
        sourcemap: false,
        rollupOptions: {
            input: {
                admin: resolve(process.cwd(), 'assets/src/admin.js'),
                portal: resolve(process.cwd(), 'assets/src/portal.ts'),
            },
            output: {
                // HASHED, and found by PHP through the manifest. Not a stable
                // `portal.js`: WordPress appends `?ver=` to an enqueued URL, and
                // the lazy chunks import the entry by its bare name, so the
                // browser loaded `portal.js?ver=…` and `portal.js` as two
                // modules, ran the whole bundle twice, and Inventory (the lazy
                // screen) crashed on a second React. Seen in wp-admin. The hash
                // busts caches on update instead, and the URL is enqueued with
                // no `?ver=`.
                entryFileNames: '[name]-[hash].js',
                chunkFileNames: 'chunks/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash][extname]',
            },
        },
    },
});
