import { useEffect } from 'react';

const colours = (el, { wall, ink }) => { el.style.setProperty('--wall', wall); el.style.setProperty('--ink', ink); };

// Repaints the wall around `ref` to suit whichever photo is in the middle of the
// screen. Each [data-wall] element inside carries its colours as "wall ink".
export function useWallFollows(ref) {
  useEffect(() => {
    const page = ref.current?.closest('.wall');
    if (!page || !window.IntersectionObserver) return undefined;
    const photos = [...ref.current.querySelectorAll('[data-wall]')];
    const inView = new Set();
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      // Photos side by side arrive together; the first one decides.
      const lead = photos.find((el) => inView.has(el));
      if (!lead) return;
      const [wall, ink] = lead.dataset.wall.split(' ');
      colours(page, { wall, ink });
    }, { rootMargin: '-45% 0px -50% 0px' });
    photos.forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [ref]);
}

export const wallData = (room) => `${room.wall} ${room.ink}`;
