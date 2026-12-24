// Lays a set of photos out in rows with nothing cropped: one large photo with
// its caption beside it, then a row or two sharing one height, and so on.
// Returns the photos with their place in the row.
export function layRows(photos) {
  const rows = [];
  let i = 0;
  while (i < photos.length) {
    const left = photos.length - i;
    // Tall photos stand next to something; on their own they leave half the wall empty.
    const alone = left === 1 || (rows.length % 3 === 0 && left !== 2 && photos[i].ratio >= 1.2);
    let row = [photos[i]];
    if (!alone) {
      const target = rows.length % 3 === 2 ? 3.4 : 2.1;
      const width = () => row.reduce((t, p) => t + (p.ratio || 1.5), 0);
      while (i + row.length < photos.length && width() < target && row.length < 4) row.push(photos[i + row.length]);
      // Don't leave a single photo stranded on a last row.
      if (left - row.length === 1 && row.length < 4) row = photos.slice(i);
    }
    rows.push(row);
    i += row.length;
  }
  let solos = 0;
  return rows.flatMap((row, r) => {
    const total = row.reduce((t, p) => t + (p.ratio || 1.5), 0);
    const solo = row.length === 1;
    if (solo) solos += 1;
    const pair = row.length === 2 && row.every((p) => p.ratio < 1);
    return row.map((photo) => ({
      photo, row: r, solo, flip: solo && solos % 2 === 0, pair,
      width: (photo.ratio || 1.5) / Math.max(total, 1.9), gaps: row.length - 1,
    }));
  });
}
