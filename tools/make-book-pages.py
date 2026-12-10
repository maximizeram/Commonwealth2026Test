#!/usr/bin/env python3
"""
Turn a PDF into the page images the Museum book viewer reads.

  python3 tools/make-book-pages.py MyBook.pdf book-id [--width 1400]

Creates assets/books/<book-id>/ with:
  p-001.webp, p-002.webp, ...   one image per page (what the flip / scroll viewer shows)
  thumb.webp                    small cover for the Museum card
  <book-id>-web.pdf             a lightweight PDF for the "Download PDF" button
and prints the entry to paste into museum.js.

Needs: Python 3 + Pillow (pip3 install pillow) and either poppler's `pdftoppm`
(Mac: brew install poppler) or PyMuPDF (pip3 install pymupdf).
Run it from the site folder. Re-run any time the PDF changes (it replaces the old pages).
"""
import argparse, glob, os, shutil, subprocess, sys, tempfile
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('pdf'); ap.add_argument('book_id')
ap.add_argument('--width', type=int, default=1400, help='page image width in px (default 1400)')
ap.add_argument('--quality', type=int, default=82)
a = ap.parse_args()

out = os.path.join('assets', 'books', a.book_id)
if os.path.isdir(out):
    for f in glob.glob(os.path.join(out, 'p-*.webp')): os.remove(f)
os.makedirs(out, exist_ok=True)
tmp = tempfile.mkdtemp()

if shutil.which('pdftoppm'):
    subprocess.run(['pdftoppm', '-png', '-scale-to-x', str(a.width), '-scale-to-y', '-1', a.pdf, os.path.join(tmp, 'pg')], check=True)
    pngs = sorted(glob.glob(os.path.join(tmp, 'pg-*.png')))
else:
    try:
        import fitz
    except ImportError:
        sys.exit('Install poppler (brew install poppler) or PyMuPDF (pip3 install pymupdf) first.')
    pngs = []
    for i, page in enumerate(fitz.open(a.pdf), 1):
        z = a.width / page.rect.width
        p = os.path.join(tmp, f'pg-{i:04d}.png'); page.get_pixmap(matrix=fitz.Matrix(z, z)).save(p); pngs.append(p)

pages = []
for i, p in enumerate(pngs, 1):
    im = Image.open(p).convert('RGB'); pages.append(im)
    im.save(os.path.join(out, f'p-{i:03d}.webp'), 'WEBP', quality=a.quality, method=6)
t = pages[0].copy(); t.thumbnail((480, 640)); t.save(os.path.join(out, 'thumb.webp'), 'WEBP', quality=80)
pdf_path = os.path.join(out, f'{a.book_id}-web.pdf')
pages[0].save(pdf_path, 'PDF', save_all=True, append_images=pages[1:], quality=80, resolution=150)
shutil.rmtree(tmp)
mb = os.path.getsize(pdf_path) / 1e6
print(f'\nDone: {len(pages)} pages in {out}/  (web PDF {mb:.1f} MB)\n\nPaste into museum.js:\n')
print("  { type: 'book', id: '%s', title: 'TITLE', by: 'AUTHOR', caption: 'ONE-LINE DESCRIPTION'," % a.book_id)
print("    pages: { dir: 'assets/books/%s/', count: %d, ext: 'webp' }," % (a.book_id, len(pages)))
print("    pdf: '%s' }," % pdf_path.replace(os.sep, '/'))
