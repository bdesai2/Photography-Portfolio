# Photofy Me

The photography site of Bhargav Desai: https://photofy.me

React, built with Vite. Every page is written to HTML at build time, so photos
and text appear before any JavaScript runs. Hosted on Netlify; photos live in
Cloudinary.

## Run it

Needs Node 22.12 or newer.

```
npm install
npm start          # development, http://localhost:5173
npm run build      # finished site in build/
npm run preview    # serves build/ the way Netlify does, http://localhost:4173
npm test           # unit tests
npm run test:e2e   # browser and accessibility tests; run a build first
```

Copy `.env.example` to `.env` to make the contact form and analytics work locally.

## Change things

| To change | Edit |
|---|---|
| Photos and captions in the collections | The `/admin` page, or `src/data/images.json` |
| National park photos and notes | `src/data/images.json` |
| Prices, packages, FAQ, wall colours, homepage photos | `src/data/site.js` |
| Print shop, deposit or prep guide wording | `CLAIMS` in `src/data/site.js` |

A new collection works without other changes. It gets a plain white wall until
it has a colour in `ROOMS`.

## How the photo data fits together

- `src/data/images.json` is what the admin page commits to. It always wins.
- `src/data/photo-details.json` fills gaps: proportions, plus captions and
  descriptions for photos that had none. Editing a caption in `/admin` replaces it.

## Where things are

- `src/pages/`, `src/components/`: the site
- `src/lib/catalog.js`: turns the data into collections, parks and addresses,
  and lists redirects from the old site's addresses
- `src/lib/meta.js`: titles, descriptions, share images and structured data
- `scripts/prerender.mjs`: writes the HTML pages, sitemap and redirects
- `netlify/functions/admin.js`: the admin page's backend

## Netlify settings

Set these under Environment variables: `REACT_APP_EMAILJS_SERVICE_ID`,
`REACT_APP_EMAILJS_TEMPLATE_ID`, `REACT_APP_EMAILJS_PUBLIC_KEY`,
`REACT_APP_GA_MEASUREMENT_ID`, `ADMIN_PASSPHRASE`, `CLOUDINARY_API_KEY`,
`CLOUDINARY_API_SECRET`, `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`.
