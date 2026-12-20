# BuildPCBs Web

The BuildPCBs marketing site, built with React, TypeScript, Vite, and Tailwind CSS.

## Development

Install dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

Vite prints the local URL when the server starts (normally `http://localhost:5173`).

## Production build

```bash
pnpm build
pnpm preview
```

The production output is written to `dist/`.

## Routing and deployment

Routes are selected client-side in `src/App.tsx`. Configure the production host to serve `index.html` as the fallback for paths such as `/pricing`, `/blog`, and `/documentation`.

The `/app` and `/explorer` routes redirect to their corresponding BuildPCBs applications in the browser.

## Blog publication

The ten-article initial batch lives in `src/content/blog-rollout.json`. Keep that
batch stable. Add future daily posts in a separate content module and merge them
into `blogPosts` in `src/content/blog.ts`, after reviewing the complete catalogue
and primary search intents. Do not cross-post another managed site's articles.

The native Vite build also prerenders the blog index, the original design
tutorial and the new article routes through the existing navigation, theme and
footer components. Other application routes retain the host's existing SPA
fallback. Static article routes use trailing-slash canonicals. Do not add a
blanket rewrite that masks generated `blog/*/index.html` assets.

Use real publication dates in Published labels, Article metadata and RSS.
Editorial dates order this collection and are separately labelled; they are not
evidence that a newly published article was available earlier. Existing source
articles and dates remain unchanged. Generic demonstration posts are preserved
but are not promoted into additional feed items or Article schemas.

`pnpm build` runs TypeScript, the client build and native blog prerendering.
`python3 scripts/verify-blog-rollout.py` checks visible bodies, metadata, dates,
images, sitemap, RSS, original-source preservation and batch uniqueness.
After production deployment, run it again with `--live` and verify the host's
canonical deployment has succeeded. Record each release in
`docs/blog-publications/`; a Git push alone does not establish publication.
