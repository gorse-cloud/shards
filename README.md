# Shards UI and Shards Vue

This workspace maintains two independent packages originally created by DesignRevision:

- [@gorse/shards-ui](packages/shards-ui) — Bootstrap styles and JavaScript. [MIT license](packages/shards-ui/LICENSE)
- [@gorse/shards-vue](packages/shards-vue) — Vue 3 components. [MIT license](packages/shards-vue/LICENSE)

## Dashboard

[Shards Dashboard Vue](packages/shards-dashboard-vue) is a private example app that uses both local libraries. After installation, run `pnpm dashboard:dev` from the repository root or `pnpm dashboard:build` for a production build.

## Development

Use Node.js 22 and pnpm 10.33.0 from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

The Vue sandbox imports the local UI package. After editing SCSS, run `pnpm --filter @gorse/shards-ui css` to refresh the stylesheet.

## Documentation

Run `pnpm docs:dev` for the Shards Vue site or `pnpm docs:build` to generate `packages/docs/dist` for static hosting at `/`. The site reads the Markdown, examples and component APIs in `packages/shards-vue/src` when Vite starts. Restart after editing documentation.

## Releases

Bump the version of each package to publish on `main`. CI builds and packs both packages, then publishes changed versions in dependency order using `NPM_TOKEN`. Use `pnpm pack` so the local workspace dependency becomes a semver range in the published Vue package.