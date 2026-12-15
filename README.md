# Revedroid site

The website for [Revedroid](https://github.com/Lilithbtw/Revedroid), the Android app for Cloudreve v4. It's one static page served from Cloudflare Pages, plus two small Pages Functions behind the "Star and visit on GitHub" button.

## What's here

```
public/                 Everything that gets served
  index.html            The page, including its metadata and app schema
  404.html              Not-found page (served by Pages with a real 404 status)
  robots.txt            Crawler rules; /star is disallowed and also sends noindex
  sitemap.xml           The one canonical URL; update lastmod after content changes
  favicon.ico           32 px fallback favicon
  styles.css            Styles, including both themes
  theme.js              Theme toggle; loaded in <head> so there's no flash
  _headers              Security headers and image caching for Cloudflare Pages
  images/               Screenshots (540 px and responsive 270 px WebP), icons, social card
functions/star/
  index.js              GET /star: sends the visitor to GitHub to approve the star
  callback.js           GET /star/callback: stars the repo, revokes the token, opens the repo
lib/github-star.js      Shared helpers for the two functions
scripts/update-screenshots.py   Rebuilds images/ from the app repo's docs/screenshots
```

## Run it locally

```sh
npx wrangler pages dev
```

This serves `public/` and runs the functions at http://localhost:8788. Put the GitHub App values from below in a `.dev.vars` file (it's gitignored) to try the star flow; without them, the button just opens the repository.

```
GITHUB_CLIENT_ID=Iv23...
GITHUB_CLIENT_SECRET=...
```

Any static file server works for the page alone, but `/star` only exists under Wrangler or on Pages.

## Deploy to Cloudflare Pages

Either connect this repository in the Cloudflare dashboard (Workers & Pages, then Create, then Pages, then Connect to Git) with no build command and `public` as the build output directory, or deploy from your machine:

```sh
npx wrangler pages deploy
```

`wrangler.toml` already names the project `revedroid` and points at `public/`.

## How the star button works

GitHub has no link that stars a repository by itself. Starring needs the visitor's permission, so the button goes through a GitHub App that can do one thing, star repositories:

1. `/star` redirects to GitHub, where the visitor approves the app. GitHub only asks the first time.
2. GitHub sends them back to `/star/callback`, which swaps the code for a token, stars `Lilithbtw/Revedroid`, revokes the token straight away, and redirects to the repository.

If the visitor says no, or anything fails, they still end up on the repository. The page also has a plain "Visit without starring" link.

### Set up the GitHub App

1. On GitHub, open Settings, then Developer settings, then GitHub Apps, and choose New GitHub App.
2. Give it a name (for example "Star Revedroid") and use the site's address as the homepage URL.
3. Under Callback URL, add `https://<your-domain>/star/callback`. Add the `pages.dev` address too if you use it, and `http://localhost:8788/star/callback` for local testing.
4. Under Webhook, clear Active.
5. Under Permissions, open Account permissions and set Starring to Read and write. Leave every other permission at No access.
6. Create the app, note its Client ID, and generate a client secret.
7. In the Cloudflare dashboard, open the Pages project, then Settings, then Variables and Secrets. Add `GITHUB_CLIENT_ID` as text and `GITHUB_CLIENT_SECRET` as a secret, for Production (and Preview if you want it there). Redeploy so the functions see them.

Visitors who approved the app can revoke it any time under Settings, then Applications, then Authorized GitHub Apps on GitHub.

## Updating the screenshots

The screenshots come from the app repository's `docs/screenshots`. After retaking them there:

```sh
python3 scripts/update-screenshots.py ../revedroid/docs/screenshots
```

The page uses all twelve by file name. If you add or rename one, update `index.html` too.

## Colours

Both themes use combination 75 from Sanzo Wada's *A Dictionary of Color Combinations*: Pale King's Blue `#a7d4e4` and Violet Blue `#40456a`. The light theme is a blue sky over a violet planet, like the app icon. The dark theme swaps them. Every other colour on the page is one of the two mixed toward white or black, so text stays readable in both themes. The headings use [Unbounded](https://fonts.google.com/specimen/Unbounded) and the body text uses [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next).
