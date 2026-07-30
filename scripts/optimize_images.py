"""One-off asset optimization pass: generate .webp siblings for the product/logo
PNGs and fix assets/img/logo/logo.png (it is actually a GIF saved with a .png
extension). Safe to re-run; originals are never deleted.
"""
from pathlib import Path
from PIL import Image, ImageSequence

ROOT = Path(__file__).resolve().parent.parent
IMG_DIRS = [ROOT / "assets/img/monsterg", ROOT / "assets/img/logo"]
WEBP_QUALITY = 82


def to_webp(png_path: Path) -> None:
    webp_path = png_path.with_suffix(".webp")
    with Image.open(png_path) as im:
        im = im.convert("RGBA")
        im.save(webp_path, "WEBP", quality=WEBP_QUALITY, method=6)
    print(f"webp: {webp_path.relative_to(ROOT)} ({webp_path.stat().st_size // 1024} KB, was {png_path.stat().st_size // 1024} KB)")


def fix_mislabeled_logo() -> None:
    logo = ROOT / "assets/img/logo/logo.png"
    with Image.open(logo) as im:
        if im.format != "GIF":
            return
        frame = ImageSequence.Iterator(im)[0].convert("RGBA")
        frame.save(logo, "PNG")
    print(f"fixed: {logo.relative_to(ROOT)} re-saved as real PNG (was GIF renamed .png)")


def main() -> None:
    fix_mislabeled_logo()
    for d in IMG_DIRS:
        for png in sorted(d.glob("*.png")):
            to_webp(png)


if __name__ == "__main__":
    main()
