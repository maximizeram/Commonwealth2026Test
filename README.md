# Commonwealth Toy Store — Angry Birds Classic (proof of concept)

Static site for GitHub Pages: push these files to the repo root and enable Pages. No build step.
To preview locally: `python3 -m http.server 8000` in this folder, then open http://127.0.0.1:8000 (YouTube needs a real http address, not file://).

## Product pages and image galleries
Click any card to open its product page (`#product/<id>`): big image, thumbnails + arrows (and the left/right arrow keys), description, specs, Add to Cart.
In **products.js**, give any product `gallery: [{f:'gallery/file.webp', l:'Front'}, ...]` (files live in assets/products/) and `desc: 'text'`.
Red (Angry) already has the 6-view turnaround. Products without them show their single photo and an auto-written description. The descriptions are placeholders: edit them.

## Museum books (flip / scroll reader)
A `type:'book'` entry in **museum.js** adds a card that opens a reader: two-page flip on wide screens, single page on phones, plus a Scroll mode and a Download PDF button.
To add or update a book, run from the site folder (needs Python + Pillow, and poppler: `brew install poppler`):
`python3 tools/make-book-pages.py MyBook.pdf book-id`
It writes the page images, cover thumbnail and a lightweight web PDF into `assets/books/book-id/` and prints the museum.js entry to paste in.

## Edit things
- **products.js** – one line per product. `pcs` = run size (500–4000) and drives the badge, "Rare" (<=500 pcs) and the placeholder price. `photo` = file in assets/products/ (blank shows "Photo coming soon"). `tag:'New'` adds a New ribbon. `status:'presale'` moves it to the Presale page.
- **museum.js** – list files you drop in assets/museum/ (`type:'image'` for jpg/png, `type:'pdf'` for PDFs).
- **Media row** (index.html, `#media`) – Instagram post embed, a YouTube thumbnail (video id `HqhCAXqZarM`, swap it for any video), and an Amazon tile that links to amazon.com for now.
- **Social icons** – set the YouTube / Instagram links at the top of index.html.
- **Burst** – assets/ab-burst.svg spins on card hover (styles.css, `.burst`, 22s per turn; raise the number to slow it down; the Mac "Reduce motion" setting does not disable it).
- **Banner** – assets/ab-banner.svg scales to the full width of any screen, so it is never cropped on a portrait phone.

## Shopify later
Cart is a localStorage demo; Checkout/Sign In are stubs. Map each product id to a Shopify variant and swap the `data-add` handler in app.js.
