"""Makes assets/earth.webp, the globe's map: land by how bright it is, water at zero.

Run: python3 scripts/earth.py <Land_ocean_ice_2048.jpg> assets/earth.webp
The picture is NASA's Blue Marble, https://visibleearth.nasa.gov/images/57752
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

source, target = sys.argv[1:3]
rgb = np.asarray(Image.open(source).convert("RGB").resize((2048, 1024), Image.LANCZOS)).astype(float) / 255
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
light = 0.35 * r + 0.5 * g + 0.15 * b
# Water is bluer than it is red. Ice is bright in all three, so it stays land.
water = np.clip((b - r - 0.03) / 0.05, 0, 1) * (light < 0.55)
land = 1 - np.asarray(Image.fromarray((water * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.6))).astype(float) / 255
shade = 0.42 + 0.58 * np.clip((light - 0.08) / 0.62, 0, 1) ** 0.62
out = np.clip(land * shade, 0, 1)
# The north pole is sea ice, which the displays draw as water. Greenland, the last land, ends at 83.7 degrees north,
# and everything outside 95 to 10 degrees west ends at 82.
row = lambda latitude: round((90 - latitude) / 180 * 1024)
column = lambda longitude: round((longitude + 180) / 360 * 2048)
out[: row(83.8)] = 0
out[: row(82), : column(-95)] = 0
out[: row(82), column(-10) :] = 0
Image.fromarray((out * 255).astype("uint8")).save(target, quality=58, method=6)
