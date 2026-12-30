"""Reads the photographs again: flattens each one, finds every word, glyph and edge of our screens in it, and writes
landmarks.json. Run it when a screen gains parts, or when you have a better photograph.

    pip install numpy opencv-python
    python3 fidelity/read.py <folder with the photographs>

docs/EVIDENCE.md links every photograph. They belong to the people who took them, so none is in this repository.
cameras.json holds what turns each one flat: two numbers for the bend of its lens, and the 3 by 3 matrix that takes the
straightened picture to a display of 1920 by 1080 px. A photograph that shows the display small has `blurs` of its own."""
import json, pathlib, re, subprocess, sys, tempfile
import cv2, numpy as np

HERE = pathlib.Path(__file__).parent
SCALE = 2         # pixels we compare per display px
REACH = 14        # how far from our own place a part is looked for, in display px
BLURS = 2, 3.5, 5  # screens at the edge of a picture are less sharp, so ours is blurred as much before we compare
SURE = 0.8        # how alike the two shapes have to be, where 1 is the same picture
CLEAR = 0.05      # how much better the best place has to be than any other place in reach


def flatten(photo, camera):
    """The photograph as the display shows it, with the lens and the angle taken out."""
    height, width = photo.shape[:2]
    y, x = np.mgrid[0:1080 * SCALE, 0:1920 * SCALE] / SCALE
    q = np.stack([x, y, np.ones_like(x)], -1) @ np.linalg.inv(camera['flat']).T
    q = q[..., :2] / q[..., 2:]
    straight = np.hypot(q[..., 0], q[..., 1])
    bent, (a, b) = straight.copy(), camera['lens']
    for _ in range(30):
        bent = np.clip(bent - (bent * (1 + a * bent**2 + b * bent**4) - straight) / (1 + 3 * a * bent**2 + 5 * b * bent**4), 0, 2)
    at = (q * (bent / np.maximum(straight, 1e-9))[..., None] * width / 2 + [width / 2, height / 2]).astype('float32')
    return cv2.remap(photo, at[..., 0], at[..., 1], cv2.INTER_CUBIC)


def gray(picture, blur):
    return cv2.GaussianBlur(cv2.cvtColor(picture, cv2.COLOR_BGR2GRAY).astype('float32'), (0, 0), blur)


def peak(score, x, y, axis):
    """The top of the hill between pixels."""
    size = score.shape[1 - axis]
    at = (x, y)[axis]
    if not 0 < at < size - 1: return None
    a, b, c = (score[y, x + d] if axis == 0 else score[y + d, x] for d in (-1, 0, 1))
    return at + (0.5 * (a - c) / (a - 2 * b + c) if a + c != 2 * b else 0)


def find(ours, photo, part):
    """Where the photograph has this part, or None when it can't be told."""
    x0, y0, x1, y1 = (round(v * SCALE) for v in part['cut'])
    x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, ours.shape[1]), min(y1, ours.shape[0])
    piece = ours[y0:y1, x0:x1]
    if piece.size == 0 or piece.std() < 2: return None
    dx, dy = (REACH * SCALE if part['kind'] in ('word', 'glyph') or part['kind'] == way else 0 for way in ('x', 'y'))
    if x0 < dx or y0 < dy or x1 + dx > ours.shape[1] or y1 + dy > ours.shape[0]: return None
    field = photo[y0 - dy:y1 + dy, x0 - dx:x1 + dx]
    if (field == 0).mean() > 0.02: return None
    # Light spills over an edge where the camera burned out, and a second edge close by can be taken for the first.
    if part['kind'] in 'xy' and (field.max() > 250 or part['crowded']): return None
    score = cv2.matchTemplate(field, piece, cv2.TM_CCOEFF_NORMED)
    _, best, _, (x, y) = cv2.minMaxLoc(score)
    far = np.hypot(*(np.mgrid[0:score.shape[0], 0:score.shape[1]] - np.array([y, x])[:, None, None])) > 5 * SCALE
    if best < SURE or (far.any() and score[far].max() > best - CLEAR): return None
    moved = [(peak(score, x, y, axis) if reach else 0) for axis, reach in ((0, dx), (1, dy))]
    if None in moved: return None
    return best, [(at - reach) / SCALE for at, reach in zip(moved, (dx, dy))]


def main(folder):
    cameras = json.loads((HERE / 'cameras.json').read_text())
    landmarks = {}
    with tempfile.TemporaryDirectory() as out:
        subprocess.run(['node', str(HERE / 'run.mjs'), '--parts', out], check=True)
        for screen, photos in cameras.items():
            drawn = cv2.imread(f'{out}/{screen}.png')
            parts = json.loads(pathlib.Path(out, f'{screen}.json').read_text())
            for part in parts:
                axis = 'xy'.find(part['kind'])
                part['crowded'] = axis >= 0 and any(p is not part and p['kind'] == part['kind'] and 0.5 < abs(p['at'][axis] - part['at'][axis]) < 1.5 * REACH and p['cut'][1 - axis] < part['cut'][3 - axis] and p['cut'][3 - axis] > part['cut'][1 - axis] for p in parts)
            landmarks[screen] = {}
            for name, camera in photos.items():
                source = cv2.imread(str(pathlib.Path(folder, f'{name}.jpg')))
                if source is None: sys.exit(f'{name}.jpg is not in {folder}')
                photo, found = gray(flatten(source, camera), 0.6), {}
                ours = [gray(drawn, blur) for blur in camera.get('blurs', BLURS)]
                for part in parts:
                    seen = [hit for picture in ours if (hit := find(picture, photo, part))]
                    if not seen: continue
                    _, moved = max(seen)
                    at = [round(a + d, 1) for a, d in zip(part['at'], moved)]
                    found[part['name']] = at if part['kind'] in ('word', 'glyph') else at['xy'.index(part['kind'])]
                landmarks[screen][name] = found
                print(f'{screen:13s} {name:12s} {len(found)} of {len(parts)} parts found')
    text = json.dumps(landmarks, ensure_ascii=False, indent=1)
    text = re.sub(r'\[\s+([\d.-]+),\s+([\d.-]+)\s+\]', r'[\1, \2]', text)
    (HERE / 'landmarks.json').write_text(text + '\n')


if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
