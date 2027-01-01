"""Makes a picture ready for this site: small files, as sharp as a large screen can show.

     python tools/picture.py <picture> [name] [width]

writes site/img/name.avif, 3200 pixels wide if the picture is that large, and name-small.avif, half as wide. The first is what a screen of
double sharpness gets, the second everybody else. A whole painting comes to about 100 to 300 kB and 40 to 120 kB. What is clear in it stays
clear. It needs Python with Pillow 11.3 or newer. """
import os
import sys
from PIL import Image, ImageOps

if len(sys.argv) < 2: sys.exit(__doc__)
source, name, width = sys.argv[1], *sys.argv[2:4], *[None] * (2 - len(sys.argv[2:4]))
name, width = name or os.path.splitext(os.path.basename(source))[0].lower().replace(' ', '-'), int(width or 3200)
to = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site', 'img')
with Image.open(source) as picture:
    picture = ImageOps.exif_transpose(picture)          # a photograph of a phone often lies on its side and says so
    clear = picture.mode in ('RGBA', 'LA', 'PA') or 'transparency' in picture.info
    # colours beside a clear edge must not mix with what is hidden under it: Pillow does this for RGBa only
    picture = picture.convert('RGBA').convert('RGBa') if clear else picture.convert('RGB')
    wide = min(width, picture.width)
    for end, w in (('', wide), ('-small', wide // 2)):
        small = picture.resize((w, round(picture.height * w / picture.width)), Image.LANCZOS)
        path = os.path.join(to, f'{name}{end}.avif')
        (small.convert('RGBA') if clear else small).save(path, quality=52, speed=4)
        print(f'{name}{end}.avif  {small.width} x {small.height}  {os.path.getsize(path) // 1000} kB')
