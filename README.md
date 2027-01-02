# Cristiano Dalbem

Personal site and portfolio: [cristianodalbem.com](https://cristianodalbem.com)

Built with Gatsby. Pushes to `master` deploy on Vercel.

## Run locally

Use Node 22.

```sh
yarn
yarn develop
```

The site runs at http://localhost:8000.

## Production build

```sh
yarn build
```

Tracking only loads in production builds, and only if these env vars are set:

- `GATSBY_GA_TRACKING_ID`
- `GATSBY_HOTJAR_ID`
- `GATSBY_GTM_ID`

Copy `.env.example` to `.env` for a local production build. `yarn develop` does not load tracking.

## License

The code is MIT. See [LICENSE](./LICENSE).
