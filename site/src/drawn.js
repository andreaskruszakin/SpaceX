/** Waits until every element on the page is defined and has drawn itself, lets `then` measure them, and tells the stylesheet to show them.
 *  Not for a vehicle: it fills the box it is given, so nothing moves when it comes. */
export const drawn = async (then) => {
  const waiting = new Set([...document.querySelectorAll(':not(:defined, spx-model, spx-docking-camera, spx-cockpit)')].map(({ localName }) => localName));
  await Promise.all([...waiting].map((name) => customElements.whenDefined(name)));
  await Promise.all([...document.querySelectorAll('.stage *')].map((node) => node.updateComplete));
  then?.();
  requestAnimationFrame(() => (document.documentElement.dataset.drawn = ''));
};
