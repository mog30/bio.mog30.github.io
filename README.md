# mog30

Personal bio card built with **Vite + React 19 + TypeScript + Tailwind CSS v4 + `@material/web` + `@material/material-color-utilities` (2025 spec)** and Material 3 Expressive motion/shape primitives.

## Development

```bash
npm install
npm run dev
```

Build production static output:

```bash
npm run build
```

## Customization

- Profile, banner (`blurPx`, `dimOpacity`), projects, PC/Phones setup, and Discord handle live in [`src/data/site.ts`](src/data/site.ts).
- Replace `public/banner.webp` with your own banner image if desired.
- Preview seasons & events via URL query params:
  - `?season=winter|spring|summer|autumn`
  - `?event=yui|birthday|halloween|christmas|newyear|midnight`

## Deployment (GitHub Pages)

Push to `main` and enable **Settings → Pages → Source: GitHub Actions**. The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds the site, refreshes live GitHub contributions & commits daily, and deploys to `bio.mog30.tech`.

## License

[MIT](LICENSE)
