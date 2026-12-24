# photofy.me: AI coding guidelines

Read README.md first. It covers commands, data files and structure.

- `src/data/images.json` is written by the live admin page. Don't reformat it or
  change its shape without changing `netlify/functions/admin.js` too.
- Components must also render on the server: no `window`, `document` or storage
  outside effects and event handlers.
- Styling is plain CSS in `src/styles.css`. Every surface sets `--wall` and
  `--ink`; derive other colours from those two.
- Photos are never cropped, except the homepage opener, small navigation
  thumbnails and share images.
- Captions say only what can be seen in the photo. No dates, names or places
  that the owner hasn't confirmed.
- Load photos through `src/lib/cloudinary.js`, never at the original size.
- Don't add claims about the business that the owner hasn't confirmed.
