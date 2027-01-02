#!/usr/bin/env python3
"""Generate 1200x630 share (OG) images + favicons from existing assets.

Outputs:
  public/og-default.jpg          site-wide share image
  public/og/town-<slug>.jpg      per-town share image (from town heroPhoto)
  public/favicon.ico             16/32/48 multi-size
  public/icons/favicon-16.png, favicon-32.png

Run manually after adding a town / changing a hero (needs Pillow):
  python3 scripts/make-og.py
Not part of prebuild: deploy hosts may not have Pillow, and the generated
files are committed/uploaded as static assets like public/images/*.
Hero photos are illustrative mood photos (captions on site say so); the
share image carries the town name + brand, never a claim about a shop.
"""
import io
import os
import urllib.request

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
PUBLIC = os.path.join(ROOT, "public")
W, H = 1200, 630
NAVY = (27, 42, 74)
GOLD = (201, 151, 63)
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

# slug -> (display label, hero source). Mirrors src/lib/towns.ts heroPhoto.
TOWNS = {
    "galena": ("Galena, IL", "images/galena-main-street.webp"),
    "fredericksburg-tx": ("Fredericksburg, TX", "images/fredericksburg-cafe.webp"),
    "cottonwood-az": ("Cottonwood, AZ", "images/cottonwood-old-town.webp"),
    # Tuba City hero is a remote Unsplash photo in towns.ts; download the
    # same file so the share image matches the page hero.
    "tuba-city-az": (
        "Tuba City, AZ",
        "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1400",
    ),
    "st-andrews-scotland": ("St Andrews, Scotland", "images/st-andrews-main-street.webp"),
}


def load(src):
    if src.startswith("http"):
        try:
            req = urllib.request.Request(src, headers={"User-Agent": "mainandmuse-og/1.0"})
            with urllib.request.urlopen(req, timeout=20) as r:
                return Image.open(io.BytesIO(r.read())).convert("RGB")
        except Exception as e:  # offline: fall back to a local illustrative photo
            print(f"  warn: could not download {src} ({e}); using cafe-counter.webp")
            src = "images/cafe-counter.webp"
    return Image.open(os.path.join(PUBLIC, src)).convert("RGB")


def crop_to(img, w=W, h=H, focus_y=0.38):
    scale = max(w / img.width, h / img.height)
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    x = (img.width - w) // 2
    y = min(max(round((img.height - h) * focus_y), 0), img.height - h)
    return img.crop((x, y, x + w, y + h))


def fit_font(draw, text, path, start, max_width):
    size = start
    while size > 20:
        font = ImageFont.truetype(path, size)
        if draw.textlength(text, font=font) <= max_width:
            return font
        size -= 4
    return ImageFont.truetype(path, size)


def share_image(src, title, subtitle):
    img = crop_to(load(src))
    # Navy gradient band across the bottom for legible text.
    band = Image.new("L", (1, H), 0)
    for y in range(H):
        t = max(0.0, (y - H * 0.42) / (H * 0.58))
        band.putpixel((0, y), int(235 * t ** 1.4))
    img = Image.composite(Image.new("RGB", (W, H), NAVY), img, band.resize((W, H)))
    d = ImageDraw.Draw(img)
    d.rectangle([56, H - 196, 56 + 72, H - 190], fill=GOLD)
    title_font = fit_font(d, title, SERIF, 76, W - 112)
    d.text((56, H - 172), title, font=title_font, fill=(255, 255, 255))
    sub_font = fit_font(d, subtitle, SANS, 34, W - 112)
    d.text((58, H - 78), subtitle, font=sub_font, fill=(255, 217, 168))
    return img


def main():
    os.makedirs(os.path.join(PUBLIC, "og"), exist_ok=True)
    default = share_image(
        "images/galena-main-street.webp",
        "Main & Muse",
        "Hidden gems on main streets around the world",
    )
    default.save(os.path.join(PUBLIC, "og-default.jpg"), quality=86)
    print("og-default.jpg", default.size)
    for slug, (label, src) in TOWNS.items():
        img = share_image(src, label, "Shops, deals & history  ·  Main & Muse")
        out = os.path.join(PUBLIC, "og", f"town-{slug}.jpg")
        img.save(out, quality=86)
        print(f"og/town-{slug}.jpg", img.size, os.path.getsize(out), "bytes")

    icon = Image.open(os.path.join(PUBLIC, "icons", "icon-512.png")).convert("RGBA")
    for size in (16, 32):
        icon.resize((size, size), Image.LANCZOS).save(
            os.path.join(PUBLIC, "icons", f"favicon-{size}.png")
        )
    icon.save(
        os.path.join(PUBLIC, "favicon.ico"),
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    print("favicon.ico + icons/favicon-16.png + favicon-32.png")


if __name__ == "__main__":
    main()
