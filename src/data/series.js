// Sets of photos that cut across the collections and the parks, by Cloudinary id
// and in viewing order. A photo that has been removed from the site drops out
// by itself, so never write a photo count into the wording.
export const SERIES = [
  {
    slug: 'small-people-big-places', title: 'Small people, big places',
    intro: "There's a person in every one of these. Some take a minute to find.",
    photos: ['20221123_114536_03_lytsku', 'DSC05346_tctcvg', 'DSC00551_vcrqqo', 'DSC07090_uhhfss', 'DSC01074_rvatoe', '20230525_153152_xnwpw5', '20210531_192746_tthkil', 'DSC09057_nenbqa', 'DSC00985_pwqmua', 'DSC09245_khytbl', '20210531_062328_y90d3y'],
    strip: ['20210531_192746_tthkil', 'DSC07090_uhhfss', '20230525_153152_xnwpw5', 'DSC00551_vcrqqo'],
  },
  {
    slug: 'the-road', title: 'The road',
    intro: 'A road is the one line in the landscape that somebody planned. It curves anyway.',
    outro: 'And then you drive home.',
    photos: ['20220312_085905_ktv4zu', 'DSC05736_nwcayz', 'DSC00374_y3gccx', '20210601_191130_abnfs5', 'DSC04573_qhdaaj', 'DSC04096_k2l4u0', '20210601_193730_x6pnir', '20230525_154546_ujt7yh', 'DSC07288_svewi3', 'DSC06684_l1cy2j', 'DSC00916_bcap1u', 'DSC09199_v2wlr7', 'DSC05845_amvltv', 'DSC02450_qirwbq'],
    strip: ['DSC04573_qhdaaj', '20220312_085905_ktv4zu', 'DSC06684_l1cy2j'],
  },
  {
    slug: 'look-it-in-the-eye', title: 'Look it in the eye',
    intro: 'Find the eye first. The rest of the animal follows.',
    photos: ['DSC07252_bjj5li', 'zebra_mutwyz', 'DSC09774_ek1yje', 'DSC08828_ogpu0h', 'DSC03644_ywquur', 'DSC08502_zx8x4r', 'DSC07502_okke1x', 'DSC09692_gfelb2', 'DSC08880_1_ndcplx', 'DSC08438_l5opca'],
    strip: ['DSC07252_bjj5li', 'DSC03644_ywquur', 'zebra_mutwyz'],
  },
  {
    slug: 'falling-water', title: 'Falling water',
    intro: 'Slow the shutter down and water turns to cloth. Speed it up and it turns back.',
    photos: ['DSC04653_h6m2ep', 'DSC00287_flpend', 'DSC09745_yskupg', 'DSC00268_u5khy1', 'mmxvwhbnzztgzbta0msg', 'DSC08645_ihrdc3', 'DSC00580_lzgpl6', 'DSC09240_g15lyk', 'DSC09590_zelbyd', '20210706_110928_h6izid'],
    strip: ['DSC04653_h6m2ep', 'DSC00287_flpend', 'mmxvwhbnzztgzbta0msg'],
  },
  {
    slug: 'low-sun', title: 'Low sun',
    intro: 'The light comes in sideways, everything turns warm, and there is never enough time.',
    photos: ['20201122_163951_wx6qma', 'DSC05490_eaj1sz', '20210528_192540_oioqd2', 'DSC00220_rjuzwh', 'DSC01339_dydo55', '20220311_170722_daozw1', 'DSC05845_amvltv', '20230601_202846_gnpd7t', 'DSC08877_nvmzgk', '20220310_175200_mzzsvy', '20210531_203119_zcowru'],
    strip: ['20201122_163951_wx6qma', '20210528_192540_oioqd2', '20210531_203119_zcowru'],
  },
  {
    // The order follows the numbers in the file names. Nothing here states a date.
    slug: 'six-desert-parks', title: 'Six desert parks',
    intro: 'Grand Canyon, Arches, Canyonlands, Capitol Reef, Bryce Canyon, Zion, in the order the camera numbered them. A motorhome turns up along the way.',
    photos: ['DSC04536_n8nxo1', '20210528_192540_oioqd2', '20210531_074505_qlncg4', 'DSC05235_pseh7r', 'DSC05438_uusrov', '20210531_203119_zcowru', 'DSC05736_nwcayz', 'DSC05845_amvltv', 'DSC06323-Enhanced_lepxfz', 'DSC06283-2_prlr4s', 'DSC06684_l1cy2j', '20210606_125346_ycoeka', 'DSC07090_uhhfss'],
    strip: ['20210531_074505_qlncg4', 'DSC06283-2_prlr4s', '20210606_125346_ycoeka', 'DSC05736_nwcayz'],
  },
];

// Two photos side by side, and what they have in common. Never pair a person
// with an animal for a joke.
export const PAIRS = {
  sitters: { photos: ['DSC07252_bjj5li', 'DSC09774_ek1yje'], line: 'Two portraits. Nobody was asked to smile.' },
  seaLions: { photos: ['DSC06175_fzpgbi', '_MG_3909_ok9zne'], line: 'Same animal, same kind of dock, very different mood.' },
  boats: { photos: ['DSC07910_npz5i6', 'DSC08751_ygd9gi'], line: 'Two places to keep a boat. One of them dressed for it.' },
  haze: { photos: ['DSC04536_n8nxo1', 'DSC04600_dz9wmf'], line: 'Grand Canyon and the Great Smokies, doing the same trick with haze.' },
};
