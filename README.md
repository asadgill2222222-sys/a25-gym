# A25 Gym

A25 Gym is an independent two-floor gym in Sheikh Khalifa City, Ras Al Khaimah. Visitors can explore strength and general fitness training, plan a first visit and contact the gym.

## Pages

| Page | File |
| --- | --- |
| Home | [index.html](index.html) |
| Training | [training.html](training.html) |
| Strength training | [training/strength-training.html](training/strength-training.html) |
| Free weights | [training/free-weights.html](training/free-weights.html) |
| Cardio & conditioning | [training/cardio-and-conditioning.html](training/cardio-and-conditioning.html) |
| General fitness | [training/general-fitness.html](training/general-fitness.html) |
| How to join | [how-to-join.html](how-to-join.html) |
| Training guide | [training-guide.html](training-guide.html) |
| Style inspiration | [style-inspiration.html](style-inspiration.html) |
| About | [about.html](about.html) |
| FAQ & joining | [faq.html](faq.html) |
| Contact | [contact.html](contact.html) |

## Before sharing

- **The owner has not yet confirmed WhatsApp on 056 112 2376.** Confirm the number with the owner and test both the call link and the prefilled WhatsApp messages on a phone.
- Check the pin on [Google Maps](https://www.google.com/maps/search/?api=1&query=A25%20Gym%20Sheikh%20Khalifa%20City%20Ras%20Al%20Khaimah&query_place_id=ChIJ4dhp4t919j4Rg1nF78warp4), the rating in the closing section and the [Instagram profile](https://www.instagram.com/a25gym/) with the owner.
- Review the illustrative images, training examples and [sharing preview](images/whatsapp-preview.jpg). Visitors can ask the gym directly about joining and opening times.
- Check the deployed address and repeat the mobile audit before sharing the link.

## Deploy on Vercel

Import the GitHub repository with the project root as the root directory. Use **Other** for the framework, leave the install and build commands empty, and set the output directory to `.`. [vercel.json](vercel.json) configures static hosting with security and cache headers. [.vercelignore](.vercelignore) excludes documentation, QA, maintenance scripts and local reports.

The configured origin is `https://a25-gym.vercel.app`. Home uses `/`. Other pages keep their `.html` paths, including the four pages in `training/`. [404.html](404.html) has root-relative links and assets so it works at any path depth. It uses `noindex` and is excluded from [sitemap.xml](sitemap.xml).

### Change the site origin

From the repository root, run the following command with the new HTTP or HTTPS origin. Leave out credentials, paths, queries and fragments.

```sh
node scripts/set-site-url.mjs https://example.com
```

The script reads the current origin from the canonical link in `index.html`. It updates canonical and sharing URLs in every page, including `training/*.html` and `404.html`, plus [robots.txt](robots.txt), the sitemap and this README. Running it again with the same origin leaves the files untouched. Redeploy after changing the origin.

## Mobile loading

- Each cover has a high-priority WebP preload with the same image candidates and sizes as its picture. Home switches to the wide cover at 768 pixels.
- Images have dimensions, alt text and explicit responsive sizes. Images below the cover load lazily and decode asynchronously.
- [site.css](site.css) contains the palette, type and layout rules. Both local WOFF2 fonts preload and use `font-display: swap`. [site.js](site.js) runs after the HTML has been parsed.
- Images, fonts and the favicon are cached for a year. Use new filenames for replacements and update their references together.

## Local verification

Run the checks from the repository root with Node.js, Chrome, Hallmark and Python 3 with Pillow and NumPy. The ignored `qa/node_modules` symlink provides the local Node dependencies. On a fresh clone, install them with `npm install --prefix qa --no-save playwright-core puppeteer-core lighthouse chrome-launcher` or link an existing installation. [qa/server.mjs](qa/server.mjs) defines the Chrome executable and the page list.

```sh
node qa/sloplint.mjs
node qa/check.mjs
node qa/hero-contrast.mjs
node qa/hero-brightness.mjs
python3 qa/contrast.py
node qa/shots.mjs
node qa/lh.mjs
```

Each browser check starts and closes a local server. The layout checks cover the 12 pages and 404 at 360, 390 and 430 pixels. The photo checks cover seven widths. Opening views at 390 × 844 are saved in `qa/reports/shots/`.

Lighthouse runs one page at a time. Local reports go to `lighthouse/` and `lighthouse-summary.md`. After deployment, run `node qa/lh.mjs --live` to audit the configured origin and write separate reports to `lighthouse/live/`.
