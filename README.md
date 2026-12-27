# Prime Water

![SvelteKit](https://img.shields.io/badge/SvelteKit-ff3e00?logo=svelte&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind-0f172a?logo=tailwindcss) ![Bun](https://img.shields.io/badge/Bun-141414?logo=bun)

A branded water bottle studio. Pick a bottle, describe the label and preview a design before starting an order.

![Prime Water homepage](docs/preview.jpg)

## Run locally

```sh
bun install --frozen-lockfile
bun run dev
```

For image generation, copy `.env.example` to `.env` and set `GEMINI_API_KEY` on the server. Keep the key private and set usage limits before hosting.

## Verify

Run `bun run check` and `bun run build`. UI components live in `src/lib/components` and endpoints in `src/routes/api`.

The demo keeps the last 50 saved designs in server memory across all sessions. Each browser can list only its own designs. Restarts clear the store. Use authenticated storage and request limits for production.
