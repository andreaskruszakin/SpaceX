// Times as the bar writes them.
const two = (n) => String(n).padStart(2, '0');

/** Hours, minutes and seconds: 09:51:16. */
export const clock = (seconds) => [seconds / 3600, (seconds / 60) % 60, seconds % 60].map((n) => two(Math.floor(n))).join(':');
/** The time since liftoff, or the time left until it: T+00:02:14. */
export const since = (seconds) => `T${seconds < 0 ? '−' : '+'}${clock(Math.abs(seconds))}`;
/** Reads either one back, in seconds. */
export const parse = (text = '') => {
  const [, before, h, m, s] = text.match(/(−?)(\d+):(\d+):(\d+)/) ?? [];
  return h === undefined ? undefined : (before ? -1 : 1) * (Number(h) * 3600 + Number(m) * 60 + Number(s));
};
