# NAWADIR BD — Dynamic E-Commerce Platform (Cloudflare Workers + Static Assets)

**Slogan:** সেরা পণ্য, সেরা দাম, সেরা অভিজ্ঞতা।

## Zero-Config Deployment (GitHub → Cloudflare)
1. Push this folder to your GitHub repository.
2. Connect the repository in **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**.
3. Cloudflare automatically runs `npx wrangler deploy` using `wrangler.toml`:
   - `main = "src/worker.js"` (handles all `/api/*` backend routes & Cloudflare Storage)
   - `[assets] directory = "./public"` (serves the HTML/CSS/JS/Bootstrap frontend)
4. No `.json` files, no `localStorage`, and zero manual Cloudflare settings required!

## Default Admin Login
- Configured in `.env`, `.dev.vars`, and `wrangler.toml`.
