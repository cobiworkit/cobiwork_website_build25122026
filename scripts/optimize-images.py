"""Tối ưu ảnh trong assets/img -> assets/img/opt (WebP + JPG, nhiều kích thước).

Chạy:  python scripts/optimize-images.py   (cần: pip install pillow)
Thêm ảnh mới: bỏ file .jpg/.png vào assets/img rồi chạy lại script và `npm run build`.
"""
import json
from pathlib import Path

from PIL import Image, ImageOps, ImageEnhance, ImageStat

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "img"
OUT = SRC / "opt"
WIDTHS = [480, 960, 1600]
SKIP = {"logo.png"}

# Chỉnh màu đồng bộ cho toàn bộ ảnh chụp: tông ấm nhẹ, tương phản & độ bão hoà vừa phải.
# Ảnh tối mới được tăng sáng (ảnh vốn sáng thì giữ nguyên để không cháy sáng). Tắt bằng: GRADE=0
import os
GRADE = os.environ.get("GRADE", "1") != "0"
NO_GRADE = {"longhau-placeholder"}


def grade(im):
    im = ImageOps.autocontrast(im, cutoff=(0.4, 0.4), preserve_tone=True)
    lum = sum(ImageStat.Stat(im.convert("L")).mean) / 255
    if lum < 0.55:
        im = ImageEnhance.Brightness(im).enhance(1 + min(0.08, (0.55 - lum) * 0.4))
    im = ImageEnhance.Contrast(im).enhance(1.04)
    im = ImageEnhance.Color(im).enhance(1.08)
    r, g, b = im.split()
    r = r.point(lambda v: min(255, int(v * 1.02)))
    b = b.point(lambda v: int(v * 0.975))
    return Image.merge("RGB", (r, g, b))


OUT.mkdir(exist_ok=True)
manifest = {}

for f in sorted(SRC.iterdir()):
    if f.suffix.lower() not in {".jpg", ".jpeg", ".png"} or f.name in SKIP:
        continue
    name = f.stem
    try:
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    except OSError as e:
        print(f"! skip {f.name}: {e}")
        continue
    if GRADE and name not in NO_GRADE:
        im = grade(im)
    w0, h0 = im.size
    widths = [w for w in WIDTHS if w < w0] + [min(w0, WIDTHS[-1])]
    widths = sorted(set(widths))
    for w in widths:
        h = round(h0 * w / w0)
        r = im.resize((w, h), Image.LANCZOS)
        r.save(OUT / f"{name}-{w}.webp", "WEBP", quality=78, method=6)
        r.save(OUT / f"{name}-{w}.jpg", "JPEG", quality=80, optimize=True, progressive=True)
    manifest[name] = {"w": widths, "ratio": round(h0 / w0, 4)}
    print(f"{f.name}: {w0}x{h0} -> {widths}")

# Ảnh cắt khung từ ảnh gốc (để thẻ sản phẩm không trùng ảnh). Toạ độ theo tỉ lệ (trái, trên, phải, dưới)
CROPS = {
    "office-small": ("private-office.jpg", (0.42, 0.18, 1.0, 1.0)),
    "office-team": ("private-office.jpg", (0.0, 0.12, 0.62, 1.0)),
    "coworking-desk": ("hot-desk.jpg", (0.30, 0.25, 1.0, 1.0)),
}
for name, (src, (l, t, r, b)) in CROPS.items():
    im = ImageOps.exif_transpose(Image.open(SRC / src)).convert("RGB")
    W0, H0 = im.size
    im = im.crop((round(l * W0), round(t * H0), round(r * W0), round(b * H0)))
    if GRADE:
        im = grade(im)
    w0, h0 = im.size
    widths = sorted(set([w for w in WIDTHS if w < w0] + [min(w0, WIDTHS[-1])]))
    for w in widths:
        rr = im.resize((w, round(h0 * w / w0)), Image.LANCZOS)
        rr.save(OUT / f"{name}-{w}.webp", "WEBP", quality=80, method=6)
        rr.save(OUT / f"{name}-{w}.jpg", "JPEG", quality=82, optimize=True, progressive=True)
    manifest[name] = {"w": widths, "ratio": round(h0 / w0, 4)}
    print(f"crop {name}: {w0}x{h0}")

# Logo: bản trắng (nền tối) + bản tối (nền sáng) + favicon + ảnh chia sẻ mạng xã hội
logo = Image.open(SRC / "logo.png").convert("RGBA")
bbox = logo.getbbox()
logo = logo.crop(bbox)
lw = 400
logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
logo.save(OUT / "logo-light.png", optimize=True)
dark = Image.new("RGBA", logo.size, (26, 26, 26, 255))
dark.putalpha(logo.getchannel("A"))
dark.save(OUT / "logo-dark.png", optimize=True)
manifest["_logo"] = {"w": logo.width, "h": logo.height}

# Wordmark lớn, màu taupe (màn tải trang + màn "Mọi thứ đã sẵn sàng" ở trang chủ)
wm_src = Image.open(SRC / "logo.png").convert("RGBA")
wm_src = wm_src.crop(wm_src.getbbox())
wm = Image.new("RGBA", wm_src.size, (163, 150, 142, 0))
wm.putalpha(wm_src.getchannel("A"))
wm.resize((1600, round(wm_src.height * 1600 / wm_src.width)), Image.LANCZOS).save(OUT / "wordmark.webp", "WEBP", quality=88, method=6)

for size, fname in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (512, "icon-512.png")]:
    canvas = Image.new("RGBA", (size, size), (26, 26, 26, 255))
    pad = round(size * 0.14)
    mark = logo.copy()
    mark.thumbnail((size - 2 * pad, size - 2 * pad), Image.LANCZOS)
    canvas.alpha_composite(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
    canvas.convert("RGB").save(OUT / fname, optimize=True)

# Ảnh Open Graph 1200x630 từ ảnh hero, có logo
hero = ImageOps.fit(ImageOps.exif_transpose(Image.open(SRC / "hero.jpg")).convert("RGB"), (1200, 630), Image.LANCZOS)
shade = Image.new("RGBA", hero.size, (0, 0, 0, 90))
og = Image.alpha_composite(hero.convert("RGBA"), shade)
mark = logo.copy()
mark.thumbnail((360, 200), Image.LANCZOS)
og.alpha_composite(mark, (60, 630 - mark.height - 60))
og.convert("RGB").save(OUT / "og-image.jpg", quality=85, optimize=True)

(OUT / "manifest.json").write_text(json.dumps(manifest, indent=1))
print("done:", len(manifest) - 1, "images")
