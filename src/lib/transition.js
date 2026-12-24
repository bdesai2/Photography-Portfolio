import { flushSync } from 'react-dom';
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const NAME = 'photo';

// Going back finishes later, on popstate; wait for the page to have changed.
const back = (navigate, steps) => new Promise((resolve) => {
  window.addEventListener('popstate', () => setTimeout(() => { flushSync(() => {}); resolve(); }), { once: true });
  navigate(steps);
});

export const thumb = (id) => document.querySelector(`[data-photo="${CSS.escape(id)}"] img`);

// Navigates so that a photo appears to lift off the wall into the viewer, or to
// go back to its place. Browsers without view transitions just change page.
export function usePhotoNavigate() {
  const navigate = useNavigate();
  return useCallback((to, options, { lift, land } = {}) => {
    const go = () => (typeof to === 'number' ? back(navigate, to) : flushSync(() => navigate(to, options)));
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || calm) { go(); return; }
    const from = lift && thumb(lift);
    if (from) from.style.viewTransitionName = NAME;
    let target;
    const transition = document.startViewTransition(async () => {
      await go();
      if (from) from.style.viewTransitionName = '';
      target = land && thumb(land);
      if (target) target.style.viewTransitionName = NAME;
    });
    // Pressing on quickly skips an animation. The page still changes, so that's fine.
    const ignore = () => {};
    transition.ready.catch(ignore);
    transition.finished.catch(ignore).then(() => { if (target) target.style.viewTransitionName = ''; });
  }, [navigate]);
}
