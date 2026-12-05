# Homepage HTML editor

The public homepage at `https://ugcarabie.com/` is now sourced from `home/index.html`, like the independent blog pages. Edit its HTML sections directly. It shares the existing CSS in `src/styles.css` and `src/tools.css`. The client module `src/home-client.js` handles search tabs, mobile navigation, session controls, public card refreshes and article image fallbacks. It does not mount React or rewrite the SEO head.

The four `HOME_...` HTML comments are publication slots. Do not delete them: the build inserts approved public creator cards, published campaigns, the tools catalog, and blog cards into these locations. Catalog content remains in its existing source files. The snapshot is regenerated on deployment and the browser can refresh public cards, retaining the snapshot if a request fails.

SEO titles, headings, descriptions and canonical URLs remain unchanged. Intentional changes to the title, H1 or meta description should also update `src/lib/homeSeo.js`, which is used by development and existing checks. Other routes, authentication, database and deployment schedule are unchanged.

Run `npm run build` and `node scripts/check-static-home-browser.mjs` (after installing Playwright and Chromium) before publishing. The build removes the temporary `dist/home/` so only the canonical root is deployed.
