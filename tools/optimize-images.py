#!/usr/bin/env python3
"""Corri nei Borghi - image optimizer.

Run by hand after adding or replacing a cover, a "tappe tile" or a course map
(same spirit as tools/new-year.py). It is not part of the deploy.

What it does, for every source image (see SOURCES below):

1. Writes three smaller copies next to it, used by the pages through `srcset`:
       2026_clusone.webp  ->  2026_clusone-480.webp
                              2026_clusone-960.webp
                              2026_clusone-1600.webp
   All three files always exist, so a page can build the names without asking
   which ones are there. An image is never enlarged: if the original is 900 px
   wide, the "-960" and "-1600" copies are 900 px wide too.
2. Re-encodes the original in place when it is wider than 1920 px or heavier
   than 500 KB (and only if the result is smaller).

Every file the tool writes is signed (EXIF "Software" = cnb-optimize-images)
and a signed original is never re-encoded again, so running the tool many
times never degrades an image twice. A photo you replace with a new export has
no signature and is processed normally.

All other photo metadata (EXIF: camera, GPS position) is removed from every
file written; the rotation stored in EXIF is applied to the pixels first.
Colour profiles are kept. An animated WebP keeps its original file untouched; its three copies are
still images made from the first frame.

Usage (from the repository root):
    pip install -r tools/requirements.txt          (once)
    python tools/optimize-images.py                 everything
    python tools/optimize-images.py --dry-run       report only, writes nothing
    python tools/optimize-images.py public/media/2027/clusone
                                                    only this folder or file
    python tools/optimize-images.py --force public/media/2027/clusone
                                                    also rebuild existing copies

Existing "-480/-960/-1600" copies are skipped unless --force is given: use it
when a photo was replaced by a different one with the same file name.
"""

import argparse
import io
import re
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow is missing. Install it with:  pip install -r tools/requirements.txt")

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent

# Glob patterns, relative to the repository root.
SOURCES = [
    "public/media/**/*.webp",
    "public/images/*_tappe_tile.webp",
    "public/images/courses/*.webp",
]

VARIANT_WIDTHS = (480, 960, 1600)
MAX_WIDTH = 1920            # originals wider than this are scaled down
MAX_BYTES = 500 * 1024      # originals heavier than this are re-encoded
DEFAULT_QUALITY = 80

# Signature written in the EXIF "Software" tag of every file the tool produces.
EXIF_SOFTWARE = 0x0131
SIGNATURE = "cnb-optimize-images"

VARIANT_NAME = re.compile(r"-(%s)$" % "|".join(str(w) for w in VARIANT_WIDTHS))


def find_sources(only: list[Path]) -> list[Path]:
    """Return the source images, optionally limited to the given files/folders."""
    found = set()
    for pattern in SOURCES:
        for path in ROOT.glob(pattern):
            if not VARIANT_NAME.search(path.stem):
                found.add(path)
    if only:
        found = {p for p in found if any(p == o or o in p.parents for o in only)}
    return sorted(found)


def resized(image: Image.Image, width: int) -> Image.Image:
    """Return `image` scaled down to `width` (never up), keeping proportions."""
    if image.width <= width:
        return image
    height = round(image.height * width / image.width)
    return image.resize((width, height), Image.LANCZOS)


def encode(image: Image.Image, quality: int, icc: bytes | None) -> bytes:
    """Encode `image` as WebP: signed, no other EXIF, colour profile kept."""
    exif = Image.Exif()
    exif[EXIF_SOFTWARE] = SIGNATURE
    buffer = io.BytesIO()
    options = {"quality": quality, "method": 6, "exif": exif.tobytes()}
    if icc:
        options["icc_profile"] = icc
    image.save(buffer, "WEBP", **options)
    return buffer.getvalue()


def kb(size: int) -> str:
    return f"{size / 1024:,.0f} KB"


def process(path: Path, quality: int, force: bool, dry_run: bool) -> tuple[int, int, int]:
    """Optimize one source image.

    Returns (bytes before, bytes after, number of variants written) for the
    original file, and prints one report line.
    """
    name = path.relative_to(ROOT).as_posix()
    before = path.stat().st_size

    with Image.open(path) as opened:
        animated = getattr(opened, "n_frames", 1) > 1  # copies use the first frame
        signed = opened.getexif().get(EXIF_SOFTWARE) == SIGNATURE
        icc = opened.info.get("icc_profile")
        image = ImageOps.exif_transpose(opened)
        has_alpha = image.mode in ("RGBA", "LA", "PA") or "transparency" in image.info
        image = image.convert("RGBA" if has_alpha else "RGB")

    # 1. Variants
    written = 0
    for width in VARIANT_WIDTHS:
        variant = path.with_name(f"{path.stem}-{width}.webp")
        if variant.exists() and not force:
            continue
        if not dry_run:
            variant.write_bytes(encode(resized(image, width), quality, icc))
        written += 1

    # 2. Original, in place
    after = before
    note = ""
    if animated:
        note = "animated, original kept"
    elif not signed and (image.width > MAX_WIDTH or before > MAX_BYTES):
        data = encode(resized(image, MAX_WIDTH), quality, icc)
        if len(data) < before:
            after = len(data)
            note = f"{image.width}px {kb(before)} -> {min(image.width, MAX_WIDTH)}px {kb(after)}"
            if not dry_run:
                path.write_bytes(data)
        else:
            note = f"{kb(before)}, original kept: re-encoding would not make it smaller"

    if written or after != before:
        parts = [f"{written} variant{'s' if written != 1 else ''}"] if written else []
        if note:
            parts.append(note)
        print(f"  {'would' if dry_run else 'done '} {name}  ({'; '.join(parts)})")
    return before, after, written


def main():
    parser = argparse.ArgumentParser(description="Optimize the site images (see the file header).")
    parser.add_argument("paths", nargs="*", type=Path, help="limit the run to these files or folders")
    parser.add_argument("--dry-run", action="store_true", help="report only, write nothing")
    parser.add_argument("--force", action="store_true", help="rebuild variants that already exist")
    parser.add_argument("--quality", type=int, default=DEFAULT_QUALITY, help="WebP quality, default 80")
    args = parser.parse_args()

    only = [p.resolve() for p in args.paths]
    sources = find_sources(only)
    if not sources:
        sys.exit("No source images found for the given paths.")

    print(f"\n  Corri nei Borghi - image optimizer{' (dry run)' if args.dry_run else ''}")
    print(f"  {len(sources)} source images\n")

    total_before = total_after = total_variants = 0
    for path in sources:
        before, after, written = process(path, args.quality, args.force, args.dry_run)
        total_before += before
        total_after += after
        total_variants += written

    print(f"\n  Originals: {kb(total_before)} -> {kb(total_after)}")
    print(f"  Variants {'to write' if args.dry_run else 'written'}: {total_variants}")
    if not total_variants and total_after == total_before:
        print("  Nothing to do.")
    elif not args.dry_run:
        print("  Review the result with: git status")
    print()


if __name__ == "__main__":
    main()
