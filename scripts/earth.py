"""Makes assets/earth.webp, the globe's map: land by how bright it is, water at zero.

Run: python3 scripts/earth.py Land_ocean_ice_2048.jpg assets/earth.webp ne_50m_land.geojson ne_50m_antarctic_ice_shelves_polys.geojson
The picture is NASA's Blue Marble, https://visibleearth.nasa.gov/images/57752. NASA's own link was down when we made this,
so ours came from https://commons.wikimedia.org/wiki/File:Land_ocean_ice_2048.jpg
The outlines that part land from sea ice are Natural Earth's, https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

source, target, *outlines = sys.argv[1:]
rgb = np.asarray(Image.open(source).convert("RGB").resize((2048, 1024), Image.LANCZOS)).astype(float) / 255
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
light = 0.35 * r + 0.5 * g + 0.15 * b
# Water is bluer than it is red. Ice is bright in all three, so it stays land.
water = np.clip((b - r - 0.03) / 0.05, 0, 1) * (light < 0.55)
land = 1 - np.asarray(Image.fromarray((water * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.6))).astype(float) / 255
shade = 0.42 + 0.58 * np.clip((light - 0.08) / 0.62, 0, 1) ** 0.62
out = np.clip(land * shade, 0, 1)
# The displays draw sea ice as water, so near the poles only what lies inside an outline stays: land and ice shelves.
outline = Image.new("L", (2048 * 3, 1024 * 3), 0)
pen = ImageDraw.Draw(outline)
place = lambda point: ((point[0] + 180) / 360 * outline.width, (90 - point[1]) / 180 * outline.height)
for feature in [feature for path in outlines for feature in json.load(open(path))["features"]]:
    shape = feature["geometry"]
    for polygon in [shape["coordinates"]] if shape["type"] == "Polygon" else shape["coordinates"]:
        pen.polygon([place(point) for point in polygon[0]], fill=255)
        for hole in polygon[1:]:
            pen.polygon([place(point) for point in hole], fill=0)
inside = np.asarray(outline.resize((2048, 1024), Image.LANCZOS)).astype(float) / 255
row = lambda latitude: round((90 - latitude) / 180 * 1024)
out[: row(66)] *= inside[: row(66)]
out[row(-58) :] *= inside[row(-58) :]
Image.fromarray((out * 255).astype("uint8")).save(target, quality=58, method=6)
