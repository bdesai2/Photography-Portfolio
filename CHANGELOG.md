# Changelog

All notable changes to this project.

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
