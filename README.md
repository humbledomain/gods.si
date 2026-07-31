# Gods

The spirituality knowledge console — 380+ subjects across gods, religions, myth and mysticism, wired to a Claude-powered knowledge source (the Oracle). Light, high-tech, one screen: subject browser on the left, chat on the right.

The Anthropic API is called **only from the backend** (`api/chat.js`); the key never reaches the browser. The site requires a deployed backend to answer — there is no client-side key entry.

## Deploy: GitHub → Vercel

1. **Unzip and create a repo.** Don't upload the zip itself to GitHub — the web uploader won't unpack it. Instead:
   ```
   git init && git add -A && git commit -m "initial"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. On Vercel: **Add New → Project → import the repo.** Framework preset: **Other**. No build command, no output directory.
3. **Settings → Environment Variables → add `ANTHROPIC_API_KEY`.** This is the step that makes the site work for visitors instead of asking them for a key. Redeploy after adding it.
4. Add your custom domain, then **replace every `DOMAIN` in `index.html`'s head block** with it. The `og:image` URLs must be absolute or link previews render blank in every messenger.
5. **Verify the share card:** paste the live URL into Slack or iMessage and confirm the image appears. X's card validator and Facebook's sharing debugger force a re-scrape after changes.

## Netlify instead

Import the repo on Netlify — `netlify.toml` is included (publish root, functions in `api/`). Add the same `ANTHROPIC_API_KEY` environment variable in Site settings.

## Editing

- **Subjects** — the `CATS` array at the top of the script in `index.html`: categories and their subject lists. Counts and search update automatically.
- **The Oracle** — `BASE_SYS` and `subjectSys` in the same script control the system prompt.
- **Brand** — edit `brand/icon.svg` / `brand/share.svg`, then re-run `python3 build-icons.py` (needs `cairosvg` + `pillow`) and copy `assets/favicon.ico` to the repo root.

## Local development

Run `vercel dev` (or `netlify dev`) with `ANTHROPIC_API_KEY` in your environment so the backend function is available locally. Opening `index.html` straight from disk shows the interface but the Oracle will report itself offline — by design, the key lives only on the server.
