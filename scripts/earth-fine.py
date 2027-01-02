"""Makes assets/earth-fine.webp, the globe's map at twice the size of earth.webp, for an Earth that is drawn large.

Run: python3 scripts/earth-fine.py land_ocean_ice_8192.jpg assets/earth-fine.webp ne_10m_land.geojson ne_10m_antarctic_ice_shelves_polys.geojson ne_10m_lakes.geojson
Needs numpy, opencv and Pillow. The picture is NASA's Blue Marble, https://visibleearth.nasa.gov/images/57752. NASA's own server didn't
answer when we made this, so ours came from https://commons.wikimedia.org/wiki/File:Nasa_land_ocean_ice_8192.jpg
The outlines are Natural Earth's, https://github.com/nvkelso/natural-earth-vector/tree/master/geojson

earth.webp tells land from water by color. This large, that leaves a soft and ragged coast, so here every coast comes from an outline. The
shader in src/ground.ts puts the edge at 0.26, which is half of what the ramp along the coast reaches.
"""
import json
import sys

import cv2
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
source, target, land, shelves, lakes = sys.argv[1:]
WIDE, HIGH, FINER = 4096, 2048, 4
mask = np.zeros((HIGH * FINER, WIDE * FINER), np.uint8)


def fill(path, value, wanted=lambda properties: True):
    for feature in json.load(open(path))["features"]:
        shape = feature["geometry"]
        if not shape or not wanted(feature["properties"]):
            continue
        for polygon in [shape["coordinates"]] if shape["type"] == "Polygon" else shape["coordinates"]:
            rings = [[((x + 180) / 360 * mask.shape[1], (90 - y) / 180 * mask.shape[0]) for x, y, *_ in ring] for ring in polygon]
            cv2.fillPoly(mask, [np.round(ring).astype(np.int32) for ring in rings], value)


fill(land, 255)
fill(shelves, 255)
# The lakes you can make out from orbit: the Great Lakes, the Caspian Sea, Lake Victoria.
fill(lakes, 0, lambda properties: properties.get("scalerank") is not None and properties["scalerank"] <= 1)

half = (cv2.resize(mask, (WIDE * 2, HIGH * 2), interpolation=cv2.INTER_AREA) > 127).astype(np.uint8)
# An island of less than 500 square kilometers is a pixel or two here, and a group of them looks like dust on the sea.
across = 40075 / half.shape[1]
size = across**2 * np.cos(np.radians(90 - (np.arange(half.shape[0]) + 0.5) / half.shape[0] * 180))
islands = cv2.connectedComponents(half, connectivity=8)[1]
half[np.bincount(islands.ravel(), np.repeat(size, half.shape[1]))[islands] < 500] = 0
# How many pixels each place is from the coast: more than nothing on land, less at sea.
inside, outside = (cv2.distanceTransform(side, cv2.DIST_L2, 5) for side in (half, 1 - half))
coast = cv2.resize((inside - outside) / 2, (WIDE, HIGH), interpolation=cv2.INTER_AREA)

rgb = np.asarray(Image.open(source).convert("RGB").resize((WIDE, HIGH), Image.LANCZOS)).astype(np.float32) / 255
light = 0.35 * rgb[..., 0] + 0.5 * rgb[..., 1] + 0.15 * rgb[..., 2]
# The photograph's shore has the sea in it, so the rim takes the light of the land behind it.
soft = lambda picture: cv2.GaussianBlur(picture, (0, 0), 2.2)
deep = (coast > 1.5).astype(np.float32)
behind = soft(light * deep) / np.maximum(soft(deep), 1e-3)
light = np.where(coast > 1.5, light, np.where(soft(deep) > 0.02, behind, light))

bright = np.clip((light - 0.08) / 0.62, 0, None)
shade = 0.42 + 0.58 * np.where(bright < 1, 0.86 * np.minimum(bright, 1) ** 0.62, 0.86 + 0.14 * np.clip((bright - 1) / 0.4, 0, 1))
ramp = np.clip(0.5 + coast / 2, 0, 1)
out = np.where(ramp < 1, np.minimum(shade, 0.52 * ramp), shade)
out[coast < -1] = 0
Image.fromarray((np.clip(out, 0, 1) * 255).astype("uint8")).save(target, quality=50, method=6)
