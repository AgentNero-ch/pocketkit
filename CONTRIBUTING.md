# Contributing

Thanks for helping improve PocketKit.

## Local Setup

```bash
npm run start
npm run check
```

The app is intentionally plain HTML, CSS, and JavaScript. Avoid adding dependencies unless they remove substantial complexity.

## Tool Guidelines

New tools should:

- run fully in the browser,
- avoid network requests,
- be understandable from the UI without tutorials,
- handle invalid input gracefully,
- include accessible labels for controls,
- keep code scoped to a small function or module section.

## Pull Request Checklist

- The app still opens from `index.html`.
- `npm run check` passes.
- The layout works at mobile and desktop widths.
- No user data is sent to a server.
- Documentation is updated when behavior changes.

## Code Style

- Prefer clear names over clever abstractions.
- Keep comments short and only where they clarify non-obvious logic.
- Use existing UI classes before adding new ones.
