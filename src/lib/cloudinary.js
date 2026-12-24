// Cloudinary resizes and re-encodes from the address alone, so a phone never
// downloads the multi-megabyte original.
const WIDTHS = [400, 640, 960, 1280, 1600, 2048];

const transform = (url, steps) => url.replace('/image/upload/', `/image/upload/${steps}/`);

export const sized = (url, width) => transform(url, `c_limit,w_${width},q_auto,f_auto`);

export const srcSet = (url) => WIDTHS.map((w) => `${sized(url, w)} ${w}w`).join(', ');

export const socialImage = (url) => transform(url, 'c_fill,g_auto,w_1200,h_630,q_auto,f_jpg');

// fl_attachment makes the browser save the file instead of opening it.
export const webCopy = (url, name) => transform(url, `c_limit,w_1600,h_1600,q_auto:good,f_jpg,fl_attachment:${name}`);
