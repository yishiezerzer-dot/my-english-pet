// Lets Node's built-in TypeScript support import the app's extensionless relative imports ('./content' -> './content.ts').
// Use: node --experimental-strip-types --import ./scripts/ts-hooks.mjs <script.ts>
import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

registerHooks({
  resolve(spec, ctx, next) {
    if (/^\.\.?\//.test(spec) && !/\.[cm]?[jt]sx?$/.test(spec) && ctx.parentURL) {
      const u = new URL(`${spec}.ts`, ctx.parentURL)
      if (existsSync(fileURLToPath(u))) return next(u.href, ctx)
    }
    return next(spec, ctx)
  },
})
