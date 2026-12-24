# Changelog

All notable changes to this project.

## [2.1.0] - 2026-12-24
- The wall now takes its colour from the photo on show, not from the collection, and changes as you scroll.
- The homepage opens on one full-width photo.
- Added six series that cut across the collections, and pairs of photos.
- Added an All photos page: sorted by colour or newest, with filters.
- Every park photo now has a title and a caption; draft captions in the collections were rewritten.
- Park pages lead with their best view, quote the guide beside the photo it describes, and link to the nearest parks.
- The parks page shows progress by state, has a "Which park is this?" game and lists the parks still to go.
- The photo viewer suggests what to look at next, and scrolls on phones.
- The booking page shows work for each kind of session, the steps, and a contact form.
- Fixed: sideways scrolling on the homepage in narrow windows.

## [2.0.0] - 2026-12-24
- Redesigned the whole site: each collection has its own wall colour, and photos hang uncropped with wall labels.
- Moved from Create React App to Vite. Every page is now prerendered to HTML.
- Every photo has its own address, share image and description.
- Collections use readable addresses. Old addresses redirect.
- Photos are resized to the screen. Downloads are 1600px copies.
- New parks map showing all 63 parks, and a new About page.
- Admin: edit captions; new photos store their size.
- Fixed: placeholder domain and contact details in search data, sitemap links to missing pages, duplicate park photos, Capitol Reef and Great Smoky Mountains spelling, outdated park entry rules.
- Removed: unused components, the per-browser download dashboard, and claims not confirmed as true.

## [0.1.0] - 2026-02-14
- Split `src/App.js` into components: `Header`, `HeroCarousel`, `AlbumsGrid`, `ContactForm`, `GalleryModal`.
- Added component files under `src/components/`.
- Introduced `src/data/images.json` as the central image manifest and updated `src/App.js` to import it.
- Created `public/images/` folders (hero + albums subfolders) and updated JSON to use relative `/images/...` URLs.
- Added `src/lib/utils.js` with `useLazyLoadImages` hook and replaced inline IntersectionObserver logic.
- Added comments throughout components and `App.js` to improve readability.
- Updated `README.md` with run instructions and image-edit guidance.

## [0.0.1] - 2026-02-13
- Initial single-file app (prior to component extraction and reorganization).
