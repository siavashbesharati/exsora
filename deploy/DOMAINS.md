# Domains — two separate projects

| Domain | Project | Deploy |
|--------|---------|--------|
| **iranexpedia.ir** | `../BLOG` (PM2 `iranexpedia`, port **3000**, VPS path `repo/BLOG`) | `BLOG/deploy.ps1` (git pull, no tarball) |
| **exsora.ir** | This repo — static landing + `/blog` proxied to app | `deploy/publish-exsora-landing.ps1` |
| **app.exsora.ir** | This repo — commerce Next.js (PM2 `iranexpedia-commerce`, **3015**) | `deploy/deploy.ps1` |

Do **not** point `iranexpedia.ir` nginx at this commerce app. Set `MARKETING_SITE_URL=https://exsora.ir` on the commerce server `.env`.