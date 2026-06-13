# PocketKit

PocketKit is a privacy-first everyday toolkit that runs entirely in your browser. It gives people small, fast utilities without ads, accounts, tracking, or server uploads.

## Why People Star It

- **Useful immediately:** text cleanup, JSON formatting, share-card generation, password creation, unit conversion, color conversion, and timestamp tools.
- **Private by design:** all work happens locally in the browser.
- **Easy to host:** static files only, ready for GitHub Pages, Netlify, Cloudflare Pages, or any plain web server.
- **Easy to contribute:** each tool is small, isolated, and documented.

## Features

- Text cleaner with case conversion, whitespace cleanup, line sorting, and duplicate removal.
- JSON formatter and minifier with validation feedback.
- Share-card generator using a local canvas renderer.
- Password generator with strength estimate and copy actions.
- Unit converter for length, weight, temperature, and data size.
- Color converter for HEX, RGB, and HSL.
- Timestamp converter for Unix time and local ISO dates.
- Installable PWA shell with offline caching.

## Run Locally

Open `index.html` directly in a browser, or run a local server:

```bash
npm run start
```

Then open `http://localhost:4173`.

## Validate

```bash
npm run check
```

The check script verifies that the important project files exist and that the service worker cache list points to real files.

## Project Goals

PocketKit aims to be:

- local-first and privacy-preserving,
- dependency-light and understandable,
- accessible by keyboard and screen readers,
- useful on desktop and mobile,
- friendly to first-time open-source contributors.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Good first contributions include adding a small utility, improving accessibility labels, translating interface strings, or adding test cases for converters.

## License

MIT. See [LICENSE](LICENSE).
