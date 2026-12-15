# Revedroid site — SEO handoff for the AI that fixes it

> **For the handling AI:** This file is a temporary task brief, not site
> documentation. Work through it top to bottom, tick off what you finish, and
> when *everything* below is done (or explicitly waived by the user in writing
> in this file), follow the **Finishing steps** at the very end: delete this
> file, commit, and push to `main`. Until then, do not delete it — update its
> checkboxes/status instead so the next session can see where things stand.

- **Audited:** 2026-12-15, against the working tree on `main` and the live site.
- **Live site verified:** `https://revedroid.pages.dev/` returns `200` and is
  byte-identical to `public/index.html`. See "Blocker B1" — whether
  `pages.dev` is the intended production host is **not** decided anywhere in
  this repo.
- **Site shape:** one static page (`public/index.html`, ~815 words) served by
  Cloudflare Pages, plus two Pages Functions (`/star`, `/star/callback`) that
  redirect to GitHub. No build step, no framework, `public/` is the output dir
  (`wrangler.toml`).

---

## 1. The goal (set this up first, then work to it)

If you have a goal-setting mechanism, create this goal before touching code:

> **Goal:** Make the single-page Revedroid site at its production URL fully
> indexable and machine-readable — correct canonical/absolute URLs, a real
> `robots.txt`, a valid `sitemap.xml`, a true `404`, complete Open Graph /
> Twitter cards with a proper share image, truthful structured data, clean
> crawler hygiene for the `/star` redirect endpoints, and no crawl/indexing
> traps left behind — then verify every item live over HTTPS and hand the
> user the (human-only) Search Console steps in §6.

### Definition of done (all must hold on the live site, checked with `curl`, not assumed)

- [ ] `GET /robots.txt` → `200`, `text/plain`, allows `/`, disallows/handles `/star*` per B6/§4.11.
- [ ] `GET /sitemap.xml` → `200`, valid XML, absolute URLs on the production host, correct `<lastmod>`.
- [ ] `GET /some-page-that-does-not-exist` → real **`404`** status (not `200`), serving the new `404.html`.
- [ ] Homepage `<head>` has a self-referencing absolute `<link rel="canonical">`, absolute `og:url`, `og:image` (absolute, `1200×630`), full Twitter card tags, and valid JSON-LD that passes a rich-results/schema validator.
- [ ] Social-share preview (Facebook/Twitter/LinkedIn debugger or equivalent fetch) renders title, description, and the `1200×630` image — not the bare app icon.
- [ ] `/star` and `/star/callback` responses carry `X-Robots-Tag: noindex` (or an equivalent agreed mechanism) and are not indexable.
- [ ] Lighthouse (mobile) SEO = 100 and no new performance regressions; hero image no longer downloads both themes.
- [ ] Human-only steps (§6) are written up for the user, with anything only they can do clearly separated from what you already did.
- [ ] This file deleted, changes committed and pushed to `main` (see Finishing steps).

---

## 2. Blockers — decisions only the user can make

Do not guess these silently. Each one blocks specific items; where a sensible
provisional default exists it is given, so you can proceed and flag the
assumption instead of stalling.

### B1. What is the production domain? ⛔ blocks canonical, `og:url`, `og:image`, sitemap, JSON-LD `url`s

Nothing in the repo (`wrangler.toml`, `README.md`, `index.html`) names a
domain. The live host `revedroid.pages.dev` works, and the Pages project is
named `revedroid`, so `https://revedroid.pages.dev/` is the provisional base —
**confirm with the user** whether:

- `pages.dev` *is* the production host, or a custom domain exists / is planned.
- If a custom domain: apex vs `www`, and which one canonicalises.
- Also confirm: are Cloudflare **preview deployments**
  (`<hash>.revedroid.pages.dev`) expected to be indexable? By default every
  preview is a full duplicate copy of the homepage. Canonical tags reduce the
  damage, but the clean options are `X-Robots-Tag: noindex` on preview hosts
  (needs a Function/Worker rule — plain `_headers` cannot match on host) or
  accepting canonical-only protection. **Ask; don't build the Function unasked.**

*Can proceed with:* `https://revedroid.pages.dev/` as base everywhere, with a
single obvious constant/placeholder so swapping hosts later is a one-line change.

### B2. A share image does not exist yet ⛔ blocks the `1200×630` og:image item

`public/images/` has only app screenshots and the square `icon-512.png`.
There is no `1200×630` (1.91:1) card. The handling AI should *create* one
(title, one-line pitch from the existing meta description, icon on the site's
two brand blues `#a7d4e4` / `#40456a` — see README "Colours") and show it to
the user, or ask the user to supply/sec approve artwork. Do not just point
`og:image` at a screenshot and call it done. Needs: `og:image:width`,
`og:image:height`, `og:image:type`, `og:image:alt`.

### B3. Search Console / Bing Webmaster access ⛔ blocks verification & submission (not the code changes)

No verification meta-tag, DNS record, or analytics/search property is
mentioned anywhere in the repo, and an AI cannot create/own a Google or Bing
account. The AI's job: prepare everything (§6), tell the user exactly which
steps are theirs (add property → verify by DNS TXT *or* HTML tag/file → submit
`sitemap.xml` → URL Inspection on `/`), and if the user picks a verification
method that needs a file/tag in this repo, add it then. Also ask whether any
analytics (e.g. Cloudflare Web Analytics) is wanted — it is **not** an SEO
ranking requirement, so "no" is a perfectly good answer.

### B4. Factual claims for structured data — verify, never invent ⛔ blocks parts of the JSON-LD

Any `SoftwareApplication` schema must only state what the page/repo already
proves: free (AGPL v3.0+, footer), Android 10+ (`operatingSystem`), download
at GitHub releases (`downloadUrl`/`installUrl`), `applicationCategory`
(e.g. `UtilitiesApplication` / `MultimediaApplication` — pick defensibly),
author Lilithbtw. **Never** fabricate `aggregateRating`, review counts, a
version number, or a price other than `0`. Open question for the user before
claiming it: the page has a "F-Droid build" card but links to GitHub releases
— is Revedroid actually published on F-Droid (→ eligible for a `sameAs`/store
link), or only shipped as a `-fdroid` APK variant? Don't add an F-Droid store
URL until confirmed.

### B5. Primary search intent / target queries — confirm, don't keyword-stuff

The page currently targets, implicitly: "Cloudreve Android app", "Cloudreve
v4 app", "Cloudreve behind Cloudflare / Cloudflare bypass app", "download
APK / F-Droid". Ask the user if there is a query they care about most (it
decides title wording in §4.6). If they have no preference, use the wording in
§4.6 and move on. This site should stay a truthful one-pager — do **not**
invent new pages, blog posts, or doorway sections to chase queries.

### B6. Crawler policy for AI bots (`GPTBot`, `ClaudeBot`, `ccbot`, …) in `robots.txt`

Not a ranking factor either way; it's the user's call whether AI crawlers may
train on / cite the page. Ask, or default to allowing all (`User-agent: *` +
`Allow: /`) and note the choice. Do not silently block AI bots.

### B7. `404.html` look & copy — low blocker

A minimal page reusing `/styles.css` (brand link home, "page not found",
links to `/` and the GitHub repo) is fine without user input; show it to them
after. It must be `noindex` (Cloudflare serves `404.html` with a 404 status;
add the meta anyway) and must not be listed in the sitemap.

## Decisions and progress — 2026-12-15

- **B1:** User confirmed `https://revedroid.pages.dev/` is live production.
  Preview deployments use canonical-only protection; no preview Function.
- **B2:** User approved the generated 1200×630 PNG social card.
- **B3:** Search Console/Bing and monitoring remain human-only follow-ups.
  No analytics requested, so none added.
- **B4:** The F-Droid build is an APK variant only; no store URL or claim added.
  JSON-LD uses only verified app facts and no ratings/version claims.
- **B5:** Prioritise “Cloudreve Android app”; title is now
  `Revedroid — Android app for Cloudreve v4`. English-only, no hreflang needed.
- **B6:** Allow all crawlers, including AI crawlers.
- **B7:** Added a branded, responsive, noindex `404.html`.

Implemented §4.1–4.10, low-risk font trimming in §4.11, favicon fallback and
180×180 touch icon. Added 270×600 responsive variants for every screenshot.
Updated the screenshot generator and README. No manifest/installability added.
Local Wrangler checks: robots 200 text/plain; sitemap 200 valid XML; unknown URL
404; `/star` and `/star/callback` 302 with `X-Robots-Tag: noindex, nofollow`.
Local mobile Lighthouse: SEO 100, performance 98. Existing live baseline:
SEO 92, performance 99. Only one hero theme downloads. A separate Playwright
visual test stalled in Vivaldi and was stopped; it is not claimed as a pass.
Live checks, external schema validation and social preview remain pending.

---

## 3. What's already good (don't regress these)

- Semantic single page: `lang="en"`, `viewport`, exactly one `<h1>`, sane
  h1→h2→h3 hierarchy, skip link, labelled sections.
- Meta description exists (95 chars); basic Open Graph present; `theme-color`
  for light/dark; SVG favicon + `apple-touch-icon`.
- All 13 `<img>`s have `width`/`height` (no CLS surprises) and descriptive
  `alt`; the 10 below-fold screenshots are `loading="lazy"`; images are WebP.
- `/index.html` → `/` is a `308` (Cloudflare handles this correctly already).
- HTTPS everywhere, `preconnect` to Google Fonts, `display=swap` on fonts.
- Security headers in `public/_headers` are solid and don't block crawlers.

---

## 4. Issues, prioritised (evidence → fix)

### P0 — critical

#### 4.1 Soft-404 everything: unknown URLs return the homepage with 200

- **Evidence:** no `public/404.html`. Verified live 2026-12-15:
  `GET /nonexistent-page-xyz`, `/robots.txt`, `/sitemap.xml`,
  `/manifest.webmanifest` all return `200 text/html` with a body
  **byte-identical to the homepage**.
- **Harm:** any invented/typo'd URL is an indexable duplicate of the homepage;
  Google may index junk URLs, dilute the real one, and report soft-404s.
  It also masks real 404s forever.
- **Fix:** add `public/404.html` (see B7) so Cloudflare Pages serves it with a
  genuine `404` status. Verify live status code afterwards — **check the
  status, not just the body**. Note the interaction: once real `robots.txt` /
  `sitemap.xml` files exist they are served as static files before the
  fallback, but keep testing all three.

#### 4.2 No `robots.txt`

- **Evidence:** file missing; live `/robots.txt` is the homepage HTML (§4.1).
- **Fix:** `public/robots.txt`: `User-agent: *`, `Allow: /`, `Disallow: /star`
  and `/star/` (decide single `/star` prefix — it covers the callback too;
  see §4.11 for why header-based `noindex` is *also* wanted), a `Sitemap:`
  line with the absolute production URL (B1), and the B6 AI-bot policy.
  Remember: `Disallow` stops crawling, so a `noindex` on a disallowed URL is
  never seen — the belt-and-braces approach in §4.11 is deliberate; pick the
  combination consciously and document it in the file.

#### 4.3 No `sitemap.xml`

- **Evidence:** file missing (live returns homepage HTML).
- **Fix:** `public/sitemap.xml` with exactly one `<url>`: the canonical
  production URL (B1), `<lastmod>` = date of the last real content change.
  Single-page site — one URL is correct; do not pad it. Keep it in sync
  manually (note in README if you touch it).

#### 4.4 No canonical, no `og:url`, relative `og:image`

- **Evidence:** `public/index.html:11-14` — `og:image` is
  `content="/images/icon-512.png"` (relative), and there is no
  `<link rel="canonical">` or `og:url` anywhere.
- **Harm:** scrapers/search engines that require absolute URLs may drop the
  image; without a canonical, `pages.dev` vs preview subdomains vs any future
  custom domain are competing duplicates (see B1).
- **Fix:** absolute canonical + `og:url` self-referencing the production URL;
  absolute `og:image` per B2. The trailing-slash form must match how the site
  is actually served (`/`).

### P1 — high

#### 4.5 Social cards are half-built (no Twitter card at all)

- **Evidence:** only `og:title/description/image/type` exist
  (`index.html:11-14`). No `twitter:card/title/description/image`, no
  `og:site_name`, `og:locale`, `og:image:width/height/type/alt`.
- **Fix:** `twitter:card` = `summary_large_image` with matching
  title/description/image; complete the OG set. Keep `og:description` and the
  meta description consistent instead of the current two different one-liners
  (95 vs 60 chars) — one canonical description, reused.

#### 4.6 Title is just the brand name; descriptions are thin

- **Evidence:** `<title>Revedroid</title>` (9 chars, `index.html:6`) —
  zero descriptive keywords; same bare text in `og:title`.
- **Fix (subject to B5):** title ≈ `Revedroid — Android app for Cloudreve v4`
  (~40–55 chars, brand first for brand searches). Rewrite the meta
  description to use the available ~150–160 chars: what it is, Android,
  Cloudreve v4, the Cloudflare differentiator, free/open-source. Apply the
  same text to `og:`/`twitter:` descriptions.

#### 4.7 Wrong share image (square icon, no dimensions)

- Covered by B2 + §4.4/4.5. The 512×512 icon crops arbitrarily in every
  card UI. Create the `1200×630` asset (e.g. `public/images/og-card.png` or
  `.webp` — PNG/JPG preferred for maximum scraper compatibility), declare its
  dimensions/type/alt, and check the rendered preview.

#### 4.8 No structured data

- **Evidence:** no `application/ld+json` anywhere.
- **Fix:** one JSON-LD block: `SoftwareApplication` (truthful fields per B4:
  `name`, `applicationCategory`, `operatingSystem: "Android 10"`,
  `offers: {price: 0, priceCurrency: "USD"}`, `license` AGPL URL,
  `downloadUrl` = GitHub releases latest, author `Person`/`Organization`
  Lilithbtw, `url` = canonical) and/or `WebSite`. Validate with Google's Rich
  Results Test / schema validator and keep it 100% consistent with visible
  page text. No ratings/reviews markup without real data (B4).

#### 4.9 Hero downloads both themes; no responsive images; LCP not prioritised

- **Evidence:** `index.html:53-54` loads *both* `grid.webp` and
  `grid-dark.webp` (540×1200); CSS merely `display:none`s one
  (`styles.css:195-196`) — browsers still download both (~33 KB each).
  Neither hero image has `loading`/`fetchpriority`; no `srcset`/`sizes`
  anywhere, yet CSS renders the phone at `min(15rem, 64vw)` (`styles.css:343`)
  — mobile users download a 540px-wide image for a ~240px slot.
- **Fix:** `<picture>` with `media="(prefers-color-scheme: dark)"` sources
  (or equivalent so only one file downloads), `fetchpriority="high"` +
  `loading="eager"` on the hero, `srcset`/`sizes` for phone and screenshots.
  Keep explicit `width`/`height` (CLS) and the existing good `alt` text.

#### 4.10 `/star` endpoints are crawlable redirectors

- **Evidence:** homepage links to `/star` twice (`index.html:45, 202`).
  `lib/github-star.js` `redirect()` sets `Cache-Control: no-store` but no
  `X-Robots-Tag`. (Live, `/star` currently 302s straight to the repo —
  the GitHub App secrets appear unconfigured in production; that's a product
  issue for the user to note, not an SEO fix.)
- **Fix:** add `X-Robots-Tag: noindex` (consider `nofollow` too) in
  `redirect()` so **both** `/star` and `/star/callback` responses carry it —
  a `_headers` rule may not apply to Function responses, so set it in code and
  verify live with `curl -sI`. Coordinate with the `robots.txt` `Disallow`
  decision in §4.2. Also confirm the callback's `?code=&state=` URLs can never
  become indexable landing pages (they only ever 302 — keep it that way).

#### 4.11 Render-blocking head resources (Core Web Vitals headroom)

- **Evidence:** synchronous `/theme.js` in `<head>` (`index.html:17` —
  intentional flash-prevention, 1.1 KB, acceptable, but acknowledged),
  render-blocking Google Fonts CSS requesting full variable ranges
  (`ital,wght@0,400..700;1,400..700` + `Unbounded 400..700` — more than the
  page uses), render-blocking `/styles.css`.
- **Fix (careful, low-risk only):** trim font axes/weights to those actually
  used; consider `preload`ing the hero image with its media condition instead
  of touching `theme.js`. Do **not** self-host fonts without updating the CSP
  in `public/_headers` (`style-src`/`font-src`). No Core Web Vitals field
  data exists in-repo — see §6; don't claim a pass you can't measure.

### P2 — worth doing while you're there

- **No web-manifest / PWA bits:** no `manifest.webmanifest` (live URL returns
  homepage HTML, §4.1). Low SEO value, but `theme-color` already exists;
  add a minimal manifest (name, short_name, display, theme/background colours
  from README, 192/512 icons) only if the user wants installability — flag,
  don't assume. Related: `apple-touch-icon` points at the 512² PNG; a true
  180×180 is the conventional size.
- **No `favicon.ico` fallback:** only SVG + PNG. Some crawlers/older browsers
  request `/favicon.ico` (currently soft-404 homepage HTML). Add a small
  `.ico` (or 32×32 PNG) at root.
- **Link hygiene:** in-content anchor linking is sparse (one `#bypass` link);
  repeated identical CTA anchor text ("Star and visit on GitHub" ×2,
  "Download the APK" ×2) is acceptable but could be made descriptive.
  External links are all absolute `https://github.com/...` — fine, no `rel`
  changes needed (no `target="_blank"` anywhere).
- **Image cache headers:** `_headers` gives `/images/*` a flat 7-day
  `max-age` with generic filenames (`settings.webp`…). Fine for now; if
  screenshots change often, version filenames or shorten caching. Not a
  ranking issue — last, and only if touching `_headers` anyway.
- **Internationalisation:** `lang="en"` only, no `hreflang`. Correct *if* the
  app/site are English-only — confirm in one line with B5 and otherwise leave.
- **Freshness signals:** add sitemap `<lastmod>` (§4.3); page has no
  visible/author date and shouldn't fake one.
- **`llms.txt` / AI-crawler extras:** optional, not a ranking factor. Skip
  unless the user asks (see B6); never let it displace P0/P1 work.
- **Do not add** `<meta name="keywords">` (ignored by Google, obsolete) or
  `noindex` to the homepage, and do not add hidden text/keyword stuffing.

### Explicitly not problems

Single-page structure (with one URL in the sitemap), one `<h1>`, `loading=
"lazy"` below the fold, `width`/`height` on every image, descriptive alts,
WebP screenshots, the `308` from `/index.html`, and the security headers in
`_headers` are all fine as-is.

---

## 5. Suggested order of work

1. **Ask B1–B6** (one message, all of them); proceed on the stated defaults
   for anything the user doesn't answer, and record the answers in this file.
2. `robots.txt` + `sitemap.xml` + `404.html` (§4.1–4.3, B7) — small, independent.
3. Head overhaul: canonical/`og:url` (§4.4), Twitter/OG completion (§4.5),
   title/description (§4.6), JSON-LD (§4.8, B4), favicon/manifest calls (P2).
4. Share image asset (§4.7/B2) — needs user approval of the artwork.
5. `/star` robots header (§4.10) + hero `<picture>`/fonts (§4.9, §4.11).
6. Verify everything live (§7), write up §6 for the user, then Finishing steps.

---

## 6. Human-only follow-ups (write these up for the user; you cannot do them)

- [ ] **Google Search Console:** add property for the production host (B1),
  verify (DNS TXT preferred, or the tag/file method from B3), submit
  `sitemap.xml`, URL-Inspect `/` and request indexing.
- [ ] **Bing Webmaster Tools:** import the Search Console property, submit the
  sitemap. (Bing still drives some ChatGPT-search results.)
- [ ] **Monitor after launch:** Search Console → Pages (watch for soft-404s and
  duplicate-without-canonical reports), Performance (queries/impressions),
  and Core Web Vitals field data once it accrues — then revisit §4.9/§4.11
  with real numbers instead of guesses.
- [ ] **Note (separate from SEO):** live `/star` currently redirects straight
  to the repo, suggesting the `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET`
  Pages secrets from the README are not set in production. The user may want
  to fix that; it is not part of this SEO task.

---

## 7. Verification checklist (run against the live site, paste results into your summary)

```sh
BASE=https://revedroid.pages.dev   # ← replace with the confirmed production host (B1)
curl -sI $BASE/robots.txt        # 200, text/plain, sane rules, Sitemap: line
curl -sI $BASE/sitemap.xml       # 200, valid XML, absolute URLs, lastmod
curl -sI $BASE/does-not-exist-xyz  # MUST be 404, not 200
curl -sI $BASE/star              # 302 + X-Robots-Tag: noindex present
curl -s $BASE/ | grep -iE 'canonical|og:|twitter:|ld\+json'   # all absolute & complete
curl -sI <absolute og:image URL> # 200, correct content-type, 1200x630
```

Plus: schema/rich-results validator on the JSON-LD, a social-preview debugger
on `/`, and mobile Lighthouse (SEO + performance) on the live URL. Fix and
re-run until clean; a claim of "done" without these outputs is not done.

---

## Finishing steps (only when §1 definition of done is fully met)

1. Confirm every checkbox in §1 is ticked and every §7 check passes live, or
   the user has explicitly waived the remainder **in writing in this file**.
2. Delete this file: `git rm SEO_AUDIT.md`
   (It was a temporary handoff brief; it must not ship as part of the site
   repo's permanent docs. Nothing in `public/` should reference it.)
3. Commit everything (the SEO fixes + the deletion of this file) with a
   clear single-line commit message summarising the SEO changes, and push
   **directly to `main`** — this repo's history is direct-to-`main` commits,
   no PR workflow:
   `git push origin main`
4. In your final message to the user, summarise: what changed (by §4 number),
   the B1–B7 answers you proceeded on, the §7 verification output, and the
   §6 human-only steps still owed (Search Console / Bing).

If finishing steps cannot be completed because a blocker (§2) is still open,
**do not delete this file and do not push a half-done state as final** — leave
it updated with what is done, what is blocked, and on what.
