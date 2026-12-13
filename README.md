# NAWADIR BD — Dynamic E-Commerce Platform

**Slogan:** সেরা পণ্য, সেরা দাম, সেরা অভিজ্ঞতা।

## Quick Deployment (GitHub → Cloudflare Pages)
1. Push this entire folder to a GitHub repository.
2. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Select your repository:
   - **Build command:** *(leave empty)*
   - **Build output directory:** `.` (or leave `/` default)
4. Click **Save and Deploy**.
5. Everything works automatically out of the box—no `.json` files, no `localStorage`, and `functions/api/[[path]].js` powers the live backend.

### Optional Persistent Cloudflare KV / D1 Binding
- To persist data permanently across all edge POPs even after cache eviction, create a **KV Namespace** and bind it as `NAWADIR_KV` (or a **D1 Database** bound as `NAWADIR_DB`) under **Pages → Settings → Functions → Bindings**.

## Default Admin Login
- **Email:** `abdullahsaymon2@gmail.com`
- **Passwords:** `Admin@2026` or `Abdullah@2026` (configured in `.env`, `.dev.vars`, and `wrangler.toml`).
