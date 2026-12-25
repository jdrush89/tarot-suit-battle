# Tarot Duel

A browser-based tarot card game for two local players or one player against the computer.

## Run locally

Use Node.js 24 and npm:

```sh
npm ci
npm run dev
```

To preview the production build, run `npm run build` followed by `npm run preview`.

## Deploy to GitHub Pages

In **Settings > Pages**, set the publishing source to **GitHub Actions**. The **Deploy to GitHub Pages** workflow publishes `dist/` on pushes to `main`. For the first deployment, you can also run the workflow manually from the **Actions** tab on `main`.

On GitHub Free, Pages requires a public repository. To keep this repository private, use a plan that supports Pages from private repositories. The game itself is a static site and does not require a backend.

## License

[MIT](LICENSE)
