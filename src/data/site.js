// Everything about the site that isn't a photo: wall colours, packages, wording.

export const SITE_URL = 'https://photofy.me';
export const SITE_NAME = 'Photofy Me';
export const PHOTOGRAPHER = 'Bhargav Desai';
export const EMAIL = 'bdesai2@gmail.com';
export const INSTAGRAM = 'https://www.instagram.com/bdesai2';
export const GURUSHOTS = 'https://gurushots.com/bdesai2/';
// This event is a 30-minute consultation, and the Book page says so.
export const CALENDLY_URL = 'https://calendly.com/bdesai2/30min';
export const PORTRAIT_URL = 'https://res.cloudinary.com/du9uhtjxi/image/upload/v1771136308/D6bDLGVZT0aJHPvqzNgRfg_c8kcec.jpg';

// The old site said these. They were switched off until confirmed as true:
// change a value to true and the matching wording comes back.
export const CLAIMS = {
  printShop: false,
  deposit: false,
  prepGuide: false,
};

const DARK_INK = '#15181A';
const LIGHT_INK = '#F6F4EF';

export const PLASTER = { wall: '#F3F4F2', ink: DARK_INK };

// One wall colour per collection, keyed by album id in images.json. A new album
// gets PLASTER until it has a colour here. `hang` picks the photos shown on the
// index pages, by Cloudinary id; leave it out to use the first three.
export const ROOMS = {
  1: { wall: '#4A1F2B', ink: LIGHT_INK, book: 'portrait', hang: ['DSC00427_plfbiu', 'DSC01339_dydo55', 'DSC03644_ywquur', 'DSC00986_pxygpb'] },
  2: { wall: '#C4D3CE', ink: DARK_INK, hang: ['DSC04653_h6m2ep', 'mmxvwhbnzztgzbta0msg', 'DSC07910_npz5i6'] },
  3: { wall: '#A9BAC9', ink: DARK_INK, hang: ['DSC08828_ogpu0h', 'DSC09774_ek1yje', 'zebra_mutwyz', 'DSC06175_fzpgbi'] },
  4: { wall: '#1C5A66', ink: LIGHT_INK, hang: ['DSC02279_ufjlot', 'DSC08751_ygd9gi', 'DSC01763_yjagwj'] },
  5: { wall: '#7C1518', ink: LIGHT_INK, book: 'event', hang: ['DSC01947_ggxv1g', 'DSC02434_kkywwc', 'DSC00176_av6ns9'] },
  6: { wall: '#F0B9A6', ink: DARK_INK, hang: ['DSC01307_hel2hg', 'DSC07252_bjj5li', 'DSC08502_zx8x4r'] },
  7: { wall: '#E2B45A', ink: DARK_INK, hang: ['20201122_163951_wx6qma', 'DSC08526_sbltzt', 'rvE6a9RDSyCprNV5Ij18Tw_yvnpj2'] },
  8: { wall: '#101B33', ink: LIGHT_INK, hang: ['DSC02450_qirwbq', 'DSC01879_zohkne', 'DSC03140_tmjp4k'] },
};

export const PARKS_ROOM = { wall: '#23402F', ink: LIGHT_INK };

// Homepage photos. The wall repaints to suit whichever one is showing.
export const HERO = [
  {
    id: '_MG_3909_ok9zne', wall: '#123F49', ink: LIGHT_INK,
    title: 'Pier Nap',
    description: 'Midday sun, zero ambition. Two sea lions commit fully to doing nothing.',
    alt: 'Two sea lions asleep on a harbor dock, one resting its head on the other.',
    place: 'Cabo San Lucas, Mexico',
  },
  { id: 'DSC08828_ogpu0h', wall: '#B4C2DA', ink: DARK_INK },
  { id: 'DSC07252_bjj5li', wall: '#1B3A2D', ink: LIGHT_INK },
  { id: 'DSC00427_plfbiu', wall: '#CFCDC8', ink: DARK_INK },
  {
    id: 'hero2_fdwqph', wall: '#EFA878', ink: DARK_INK,
    title: 'Tide Going Out',
    description: 'Orange sky, slow water. The rocks get the best seats.',
    alt: 'Waves washing over a sandy beach with dark rocks under an orange sunset sky.',
  },
  { id: 'DSC04653_h6m2ep', wall: '#24505F', ink: LIGHT_INK },
];

// Collections given a room on the homepage, in order. The rest are linked by name.
export const HOME_ROOMS = [3, 1, 8];

export const PACKAGES = [
  {
    id: 'portrait', name: 'Portrait session', price: 200, unit: '1 hour',
    includes: ['Outdoor or studio', '15 to 20 edited, high-resolution photos', 'Online gallery to view and download'],
  },
  {
    id: 'family', name: 'Family session', price: 350, unit: '2 hours',
    includes: ['15 to 20 edited, high-resolution photos', 'Online gallery to view and download'],
  },
  {
    id: 'event', name: 'Event coverage', price: 500, unit: 'up to 4 hours',
    includes: ['Birthdays, anniversaries, corporate events and concerts', 'A call beforehand to plan the day', '150 to 200 edited, high-resolution photos', 'Online gallery to view and download'],
  },
  {
    id: 'training', name: 'One-on-one training', price: 100, unit: 'per hour',
    includes: ['Camera settings, composition, light and editing', 'Aimed at beginners', 'Email support for a week afterwards'],
  },
];

export const FAQ = [
  CLAIMS.prepGuide && {
    q: 'How do I prepare?',
    a: 'After you book, I send a guide with wardrobe tips, location details and a shot list questionnaire.',
  },
  {
    q: 'When will I get my photos?',
    a: 'Within 1 week for portrait and family sessions, and 2 weeks for events. They arrive in a private online gallery you can download from.',
  },
  {
    q: 'What if I need to cancel?',
    a: CLAIMS.deposit
      ? 'Cancelling is free up to 48 hours before your session. After that the deposit is non-refundable, but you can put it toward a future booking.'
      : 'Cancelling is free up to 48 hours before your session.',
  },
  CLAIMS.printShop && {
    q: 'Can I order prints?',
    a: 'Yes. Once your gallery is ready you can order prints, canvases and albums through the print shop.',
  },
  {
    q: 'Where do you shoot?',
    a: "I'm based in Wylie, Texas, and work across the Dallas-Fort Worth area.",
  },
].filter(Boolean);

// nps.gov page for each park, keyed by gallery id in images.json.
export const NPS_CODES = {
  arches: 'arch', 'big-bend': 'bibe', biscayne: 'bisc', 'bryce-canyon': 'brca', 'canyon-lands': 'cany',
  'capital-reef': 'care', 'death-valley': 'deva', everglades: 'ever', 'grand-canyon': 'grca',
  'kings-canyon': 'seki', 'mt-rainier': 'mora', 'north-cascades': 'noca', olympic: 'olym',
  sequoia: 'seki', 'smokey-mountains': 'grsm', yosemite: 'yose', zion: 'zion',
};
