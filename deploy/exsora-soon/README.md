# exsora.ir marketing landing

Static RTL site served from `/var/www/exsora-soon` on the VPS.

The homepage source is the repository-root `landing.html`. The files in this
directory provide the static assets and verification files published alongside it.

## Sections

- Hero + CTA → `https://app.exsora.ir/start`
- درباره ما / خدمات / تماس با ما (ایمیل، تلفن، آدرس)

## Google Search Console

Keep `google*.html` verification files in this folder (served at `https://exsora.ir/…`). Do not delete after verification.

## Edit the landing page

Update the root `landing.html`; `deploy/publish-exsora-landing.ps1` publishes it as
`/var/www/exsora-soon/index.html`.

Contact details are in `landing.html` (search for `info@exsora.ir` and `تهران`).

## Publish (git pull on VPS — not scp)

```powershell
git push origin main
.\deploy\publish-exsora-landing.ps1
```

Remote: `deploy/vps-deploy-exsora-landing.sh` pulls the monorepo and copies files to `/var/www/exsora-soon`.  
Full app deploy (`.\deploy\deploy.ps1`) also syncs the landing when that script exists on the server.

The publish script fingerprints the contents of `assets/` and inserts that version into
logo and favicon URLs. Nginx can therefore cache those versioned assets for a year
without serving stale branding after an asset changes.