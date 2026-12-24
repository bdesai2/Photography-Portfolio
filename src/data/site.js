// Everything about the site that isn't a photo: packages, wording, homepage choices.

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

export const DARK_INK = '#15181A';
export const LIGHT_INK = '#F6F4EF';

export const PLASTER = { wall: '#F3F4F2', ink: DARK_INK };

// Keyed by album id in images.json. `wall` is only a fallback: pages take their
// colour from the photo on show. `intro` must stay true when photos are added.
// `hang` picks the photos for the index pages; leave it out to use the first few.
export const ROOMS = {
  1: { wall: '#4A1F2B', intro: 'Musicians, dogs, and whoever turned up on Halloween.', book: 'portrait', hang: ['DSC00427_plfbiu', 'DSC01339_dydo55', 'DSC00986_pxygpb', 'DSC03644_ywquur'] },
  2: { wall: '#C4D3CE', intro: 'Waterfalls, canyons, lakes, and one castle.', hang: ['DSC04653_h6m2ep', 'mmxvwhbnzztgzbta0msg', 'DSC07910_npz5i6'] },
  3: { wall: '#A9BAC9', intro: 'Some of them noticed the camera. None of them minded.', hang: ['DSC09774_ek1yje', 'zebra_mutwyz', 'DSC08828_ogpu0h'] },
  4: { wall: '#1C5A66', intro: 'Dallas, San Francisco, Venice, and a carousel that would not hold still.', hang: ['DSC02279_ufjlot', 'DSC08751_ygd9gi', 'DSC01763_yjagwj'] },
  5: { wall: '#7C1518', intro: 'An orchestra, from the seats and from the side of the stage.', book: 'event', hang: ['DSC02434_kkywwc', 'DSC01947_ggxv1g', 'DSC00176_av6ns9', 'DSC07091_vj4yej'] },
  6: { wall: '#F0B9A6', intro: 'Birds landing, birds waiting, and birds with opinions.', hang: ['DSC01307_hel2hg', 'DSC07252_bjj5li', 'DSC08502_zx8x4r', 'DSC07090_qzvu66'] },
  7: { wall: '#E2B45A', intro: 'Mostly pastry and wine, at various stages.', hang: ['20201122_163951_wx6qma', 'DSC08526_sbltzt', 'rvE6a9RDSyCprNV5Ij18Tw_yvnpj2'] },
  8: { wall: '#101B33', intro: 'Traffic, tents, and things a very long way off.', hang: ['DSC02450_qirwbq', 'DSC01879_zohkne', 'DSC03140_tmjp4k', 'DSC02428_gm24mq'] },
};

export const PARKS_ROOM = { wall: '#23402F', ink: LIGHT_INK };

// The photo the site opens with. The words sit on its still water, so another
// photo needs an equally empty lower half.
export const HERO = { id: 'DSC08828_ogpu0h', wall: '#B9D3EA', ink: DARK_INK };

// Homepage photos that are only in images.json's heroImages list.
export const HERO_CAPTIONS = {
  _MG_3909_ok9zne: {
    title: 'Pier Nap',
    description: 'Two sea lions commit fully to doing nothing.',
    alt: 'Two sea lions asleep on a harbor dock, one resting its head on the other.',
    place: 'Cabo San Lucas, Mexico',
  },
};

// Covers for the parks page, where the one in images.json is a road sign or hides the park.
export const PARK_COVERS = {
  'capital-reef': 'DSC05736_nwcayz', 'death-valley': 'DSC01074_rvatoe', 'mt-rainier': 'DSC09796_vtzhjq',
  everglades: 'DSC08880_1_ndcplx', zion: 'DSC07090_uhhfss',
};

// Every national park in the states he has photographed, so the site can say
// which states are finished. Names match parks-map.json.
export const STATE_PARKS = {
  Utah: ['Arches', 'Bryce Canyon', 'Canyonlands', 'Capitol Reef', 'Zion'],
  Washington: ['Mount Rainier', 'North Cascades', 'Olympic'],
  'Tennessee and North Carolina': ['Great Smoky Mountains'],
  Florida: ['Biscayne', 'Dry Tortugas', 'Everglades'],
  Texas: ['Big Bend', 'Guadalupe Mountains'],
  California: ['Channel Islands', 'Death Valley', 'Joshua Tree', 'Kings Canyon', 'Lassen Volcanic', 'Pinnacles', 'Redwood', 'Sequoia', 'Yosemite'],
  Arizona: ['Grand Canyon', 'Petrified Forest', 'Saguaro'],
};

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
