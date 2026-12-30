// The vehicles in three dimensions. They come after everything else on a page, and until then a picture of each stands in the same place.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** Asks for them. */
export const craft = () => import('../../dist/components/models.js');

/** In the line-up a vehicle turns while the pointer or the focus is on it. */
const TURN = 70;
const turns = (item) => {
  const model = item.querySelector('spx-model');
  const turn = (on) => {
    if (!calm.matches && model.pose) model.yaw = on ? model.pose.yaw + TURN : undefined;
  };
  item.addEventListener('pointerenter', ({ pointerType }) => pointerType === 'mouse' && turn(true));
  item.addEventListener('pointerleave', () => turn(false));
  item.addEventListener('focusin', () => turn(item.matches(':has(:focus-visible)')));
  item.addEventListener('focusout', () => turn(false));
};
export const lineUp = () => document.querySelectorAll('.line-up li').forEach(turns);
