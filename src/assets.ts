/** NASA's Blue Marble as land brightness, 65 KB. It ships beside this file, so a bundler or a CDN finds it by itself. */
export const EARTH: string = new URL('./earth.webp', import.meta.url).href;
/** The same, twice as fine and with the coast cut along real outlines, 179 KB. A page loads it once it shows the Earth large. */
export const EARTH_FINE: string = new URL('./earth-fine.webp', import.meta.url).href;
