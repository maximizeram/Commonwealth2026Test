/* MUSEUM — add a line per file. Drop the file in assets/museum/ and list it here.
   type: 'image' (jpg/jpeg/png), 'pdf' (opens in a new tab) or 'book' (flip/scroll reader; make its pages with
   tools/make-book-pages.py, which prints the entry to paste here). */
window.MUSEUM = [
  { type: 'book', id: 'character-encyclopedia', title: 'Angry Birds Character Encyclopedia: 2010–2011', by: 'Maximus Mapstone',
    caption: 'A collector’s guide to the Angry Birds plush toys. Preview edition: 61 pages of the book in progress.',
    pages: { dir: 'assets/books/character-encyclopedia/', count: 61, ext: 'webp' },
    pdf: 'assets/books/character-encyclopedia/character-encyclopedia-web.pdf' },
  { file: '2010-geekchicdaily-samples.jpeg', type: 'image', title: 'GeekChicDaily samples, Oct 2010',
    caption: 'The original 2010 Angry Birds plush samples sent to GeekChicDaily for preview.' }
];
