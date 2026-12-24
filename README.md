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
| Prices, packages, FAQ, collection intros, the opening photo, park covers | `src/data/site.js` |
| Series, and the homepage pairs | `src/data/series.js` |
| Print shop, deposit or prep guide wording | `CLAIMS` in `src/data/site.js` |

A new photo or collection works without other changes. Pages take their colour
from the photo on show; a photo with no `wall` in `photo-details.json` uses its
collection's colour from `ROOMS`, or plain white. Give it a `wall` and a `tone`
(any two hex colours from the photo) to place it properly on the All photos page.

## How the photo data fits together

- `src/data/images.json` is what the admin page commits to. It always wins.
- `src/data/photo-details.json` fills gaps: captions and descriptions for photos
  that had none, and things the admin page doesn't store: proportions, colours,
  `topics` (the All photos filters), `tip` (the park guide line about that photo),
  `aside` (hung small under "Along the way") and `quiz` (can be used in "Which
  park is this?"). Editing a caption in `/admin` replaces it.

## Where things are

- `src/pages/`, `src/components/`: the site
- `src/lib/catalog.js`: turns the data into collections, parks and addresses,
  lists redirects from the old site's addresses, and picks related photos
- `src/lib/rows.js`: lays a set of photos out in rows without cropping
- `src/lib/wall.js`: repaints the wall as you scroll
- `src/lib/meta.js`: titles, descriptions, share images and structured data
- `scripts/prerender.mjs`: writes the HTML pages, sitemap and redirects
- `netlify/functions/admin.js`: the admin page's backend

## Netlify settings

Set these under Environment variables: `REACT_APP_EMAILJS_SERVICE_ID`,
`REACT_APP_EMAILJS_TEMPLATE_ID`, `REACT_APP_EMAILJS_PUBLIC_KEY`,
`REACT_APP_GA_MEASUREMENT_ID`, `ADMIN_PASSPHRASE`, `CLOUDINARY_API_KEY`,
`CLOUDINARY_API_SECRET`, `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`.
