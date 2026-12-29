/** Numbers the way the displays write them: a true minus sign, fixed decimals and no thousands separator. */
export const fixed = (value: number, digits = 0): string => {
  const text = Math.abs(value).toFixed(digits);
  return value < 0 && Number(text) !== 0 ? `−${text}` : text;
};

/** The same, with a plus sign when the number is above zero. For audio trims and offsets, where the sign is the point. */
export const signed = (value: number, digits = 0): string => (value > 0 ? `+${fixed(value, digits)}` : fixed(value, digits));

/** `01:24:51`. Under an hour it drops the hours, `54:39`, unless `hours` asks for them. */
export const clock = (seconds: number, hours = false): string => {
  const whole = Math.floor(Math.abs(seconds));
  const h = Math.floor(whole / 3600);
  const pad = (n: number) => String(n).padStart(2, '0');
  const rest = `${pad(Math.floor(whole / 60) % 60)}:${pad(whole % 60)}`;
  return h || hours ? `${pad(h)}:${rest}` : rest;
};

/** `1 hour 24 minutes 51 seconds`, for a screen reader. */
export const spokenTime = (seconds: number): string => {
  const whole = Math.floor(Math.abs(seconds));
  const parts = [
    [Math.floor(whole / 3600), 'hour'],
    [Math.floor(whole / 60) % 60, 'minute'],
    [whole % 60, 'second'],
  ] as const;
  const said = parts.filter(([n]) => n).map(([n, unit]) => `${n} ${unit}${n === 1 ? '' : 's'}`);
  return said.join(' ') || '0 seconds';
};

/** Day of the year and Zulu time, `79/14:50:03Z`, as the bar shows it. */
export const zulu = (date: Date): string => {
  const day = Math.floor((date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 0)) / 86_400_000);
  return `${day}/${date.toISOString().slice(11, 19)}Z`;
};

/** Degrees and decimal minutes, `28° 15.00′ N`. */
export const coordinate = (degrees: number, axis: 'latitude' | 'longitude'): string => {
  const hundredths = Math.round(Math.abs(degrees) * 6000);
  const letter = axis === 'latitude' ? (degrees < 0 ? 'S' : 'N') : degrees < 0 ? 'W' : 'E';
  return `${Math.floor(hundredths / 6000)}° ${((hundredths % 6000) / 100).toFixed(2)}′ ${letter}`;
};
