"""Generate Canary brand assets (favicon / apple-touch-icon / og-image) under public/.

Usage:
    py scripts/generate_brand_images.py

Renders a stylized canary glyph entirely with Pillow primitives — no Cairo / svglib
required, so it runs cleanly on a stock Windows Python install.
"""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
PUBLIC.mkdir(parents=True, exist_ok=True)

# Tailwind palette
YELLOW = (250, 204, 21)        # yellow-400
AMBER = (245, 158, 11)         # amber-500
WING_SHADOW = (224, 173, 6)    # darker yellow for wing accent
TEXT_DARK = (24, 24, 27)       # zinc-900
TEXT_GRAY = (82, 82, 91)       # zinc-600
TEXT_MUTE = (113, 113, 122)    # zinc-500
WHITE = (255, 255, 255)
BG_TOP = (254, 252, 232)       # yellow-50
BG_BOTTOM = (255, 247, 215)


# --------------------------------------------------------------------------- fonts

FONT_CANDIDATES = {
    "bold":    ["C:/Windows/Fonts/YuGothB.ttc", "C:/Windows/Fonts/meiryob.ttc",
                "C:/Windows/Fonts/msgothic.ttc"],
    "medium":  ["C:/Windows/Fonts/YuGothM.ttc", "C:/Windows/Fonts/meiryo.ttc",
                "C:/Windows/Fonts/msgothic.ttc"],
    "regular": ["C:/Windows/Fonts/YuGothR.ttc", "C:/Windows/Fonts/meiryo.ttc",
                "C:/Windows/Fonts/msgothic.ttc"],
}

def get_font(size: int, weight: str = "regular") -> ImageFont.ImageFont:
    for path in FONT_CANDIDATES.get(weight, FONT_CANDIDATES["regular"]):
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    return ImageFont.load_default()


# --------------------------------------------------------------------------- bird glyph

def draw_canary(img: Image.Image, cx: float, cy: float, s: float,
                body=WHITE, wing=WING_SHADOW, beak=AMBER, eye=(30, 30, 36)) -> None:
    """Draw a stylized canary centered near (cx, cy). `s` ≈ overall body length."""
    d = ImageDraw.Draw(img)

    # Tail (behind body)
    d.polygon([
        (cx - s * 0.78, cy + s * 0.05),
        (cx - s * 0.32, cy - s * 0.05),
        (cx - s * 0.40, cy + s * 0.32),
    ], fill=body)

    # Body (oval)
    d.ellipse([cx - s * 0.45, cy - s * 0.30, cx + s * 0.45, cy + s * 0.32], fill=body)

    # Head (slightly overlapping body, upper-right)
    d.ellipse([cx + s * 0.15, cy - s * 0.55, cx + s * 0.62, cy - s * 0.10], fill=body)

    # Beak (triangle pointing right)
    d.polygon([
        (cx + s * 0.58, cy - s * 0.34),
        (cx + s * 0.82, cy - s * 0.30),
        (cx + s * 0.58, cy - s * 0.22),
    ], fill=beak)

    # Eye
    er = max(2, s * 0.045)
    d.ellipse([cx + s * 0.40 - er, cy - s * 0.40 - er,
               cx + s * 0.40 + er, cy - s * 0.40 + er], fill=eye)

    # Wing (curved teardrop, drawn as overlapping shapes)
    d.polygon([
        (cx - s * 0.18, cy - s * 0.05),
        (cx + s * 0.28, cy - s * 0.02),
        (cx + s * 0.05, cy + s * 0.28),
        (cx - s * 0.20, cy + s * 0.18),
    ], fill=wing)


# --------------------------------------------------------------------------- icons

def make_icon(size: int) -> Image.Image:
    """Yellow circle + canary glyph. Supersampled for smooth edges."""
    SS = 4
    big = size * SS
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Background circle
    d.ellipse([0, 0, big - 1, big - 1], fill=YELLOW)
    # Inner subtle highlight (top-left)
    inset = int(big * 0.06)
    d.ellipse(
        [inset, inset, big - inset * 1.6, big - inset * 1.6],
        outline=(255, 230, 120, 90), width=max(2, big // 80),
    )
    # Bird centered, body length 60% of diameter
    draw_canary(img, big / 2, big / 2, big * 0.55, body=WHITE,
                wing=WING_SHADOW, beak=AMBER)
    return img.resize((size, size), Image.LANCZOS)


def make_og() -> Image.Image:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), BG_TOP)
    d = ImageDraw.Draw(img)

    # Vertical gradient background
    for y in range(H):
        t = y / (H - 1)
        r = int(BG_TOP[0] + (BG_BOTTOM[0] - BG_TOP[0]) * t)
        g = int(BG_TOP[1] + (BG_BOTTOM[1] - BG_TOP[1]) * t)
        b = int(BG_TOP[2] + (BG_BOTTOM[2] - BG_TOP[2]) * t)
        d.line([(0, y), (W, y)], fill=(r, g, b))

    # Decorative dots, top-right corner
    for x, y, r, color in [
        (1100,  80,  40, YELLOW),
        (1055, 165,  16, AMBER),
        (1140, 200,  10, YELLOW),
        (1080, 240,   6, AMBER),
    ]:
        d.ellipse([x - r, y - r, x + r, y + r], fill=color)

    # Logo
    logo_size = 360
    logo = make_icon(logo_size)
    logo_x = 110
    logo_y = (H - logo_size) // 2 - 10
    img.paste(logo, (logo_x, logo_y), logo)

    # Text block on the right
    text_x = logo_x + logo_size + 60
    title_font = get_font(118, "bold")
    sub_font = get_font(42, "medium")
    tag_font = get_font(26, "regular")

    d.text((text_x, 170), "Canary", font=title_font, fill=TEXT_DARK)
    d.text((text_x, 312), "企業の法令違反・行政処分マップ",
           font=sub_font, fill=TEXT_GRAY)

    # Divider
    d.line([(text_x, 388), (text_x + 460, 388)], fill=YELLOW, width=4)

    d.text((text_x, 408),
           "就職活動・企業間取引のコンプライアンス確認に",
           font=tag_font, fill=TEXT_MUTE)

    # Bottom-right URL/branding line
    brand_font = get_font(22, "regular")
    brand_text = "canary.example.com"
    bbox = d.textbbox((0, 0), brand_text, font=brand_font)
    bw = bbox[2] - bbox[0]
    d.text((W - bw - 40, H - 40), brand_text, font=brand_font, fill=TEXT_MUTE)

    return img


# --------------------------------------------------------------------------- main

def main() -> None:
    apple = make_icon(180)
    apple.save(PUBLIC / "apple-touch-icon.png", "PNG", optimize=True)

    # Favicon master at 256, then save as multi-size ICO
    fav_master = make_icon(256)
    fav_master.save(
        PUBLIC / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64)],
    )

    og = make_og()
    og.save(PUBLIC / "og-image.png", "PNG", optimize=True)

    print("Generated:")
    for name in ("og-image.png", "favicon.ico", "apple-touch-icon.png"):
        p = PUBLIC / name
        size_kb = p.stat().st_size / 1024
        print(f"  {p.name:<28}  {size_kb:7.1f} KB")


if __name__ == "__main__":
    main()
