/* CATALOG — edit here. One line per product.
   pcs   = total production run (rarity badge). Price is placeholder, set by run size unless you give `price`.
   photo = filename in assets/products/ (leave '' for a "photo coming soon" tile).
   tag   = optional ribbon: 'New' (Rare is added automatically when pcs <= 500).
   status: 'stock' shows on Home / Angry Birds; 'presale' shows on the Presale page.  */
const PRICE_BY_PCS = {4000: 29.99, 2000: 34.99, 1000: 39.99, 500: 49.99};
/* Image gallery + description (optional, per product):
   gallery: [{f:'file in assets/products/', l:'caption'}, ...]   desc: 'text shown on the product page'
   Without them the product page shows its one photo and an auto-written description. */
const RED_TURNAROUND = [
  {f: 'gallery/red-1-front.webp',               l: 'Front'},
  {f: 'gallery/red-2-three-quarter-left.webp',  l: 'Three-quarter left'},
  {f: 'gallery/red-3-left.webp',                l: 'Left side'},
  {f: 'gallery/red-4-back.webp',                l: 'Back'},
  {f: 'gallery/red-5-right.webp',               l: 'Right side'},
  {f: 'gallery/red-6-three-quarter-right.webp', l: 'Three-quarter right'}
];
const P = (id, size, name, group, pcs, photo, extra = {}) => ({
  id, group, pcs, photo, status: 'stock', size: size ? String(size) : '', short: name,
  name: `${size ? size + '" ' : ''}${name} – Angry Birds${group === 'Hats' ? '' : ' Classic Plush'}`,
  price: PRICE_BY_PCS[pcs] || 39.99, ...extra
});
window.PRODUCTS = [
  P('red-angry',   5, 'Red (Angry)',       'Birds', 4000, 'Red_Angry.png', {
    gallery: RED_TURNAROUND,
    desc: 'The leader of the flock, in his trademark angry expression. This 5-inch Classic plush has embroidered eyes and brows and a soft tuft on top. Use the gallery to turn him all the way around.' }),
  P('red-happy',   5, 'Red (Happy)',       'Birds', 2000, 'Red_Surprised.png'),
  P('red-injured', 5, 'Red (Injured)',     'Birds', 1000, 'Red_Injured.png'),
  P('chuck-angry',   5, 'Chuck (Angry)',   'Birds', 4000, 'Chuck_Angry.png'),
  P('chuck-happy',   5, 'Chuck (Happy)',   'Birds', 2000, 'Chuck_Happy.png'),
  P('chuck-injured', 5, 'Chuck (Injured)', 'Birds', 1000, 'Chuck_Injured.png'),
  P('bomb-angry',   5, 'Bomb (Angry)',     'Birds', 4000, 'Bomb_Angry.png'),
  P('bomb-happy',   5, 'Bomb (Happy)',     'Birds', 2000, 'Bomb_Happy.png'),
  P('bomb-ability', 5, 'Bomb Exploding',   'Birds', 500,  'Bomb_Ability.png', {tag: 'New'}),
  P('matilda-angry',   5, 'Matilda (Angry)',   'Birds', 2000, 'Matilda.png'),
  P('matilda-ability', 5, 'Matilda (Ability)', 'Birds', 500,  'Matilda.png'),
  P('hal',      5, 'Hal',      'Birds', 1000, 'Hal.png'),
  P('terence',  '6.5', 'Terence',  'Birds', 1000, 'Terence.png'),
  P('bubbles',  '3.5', 'Bubbles',  'Birds', 1000, 'Bubbles.png'),
  P('stella-neutral', 5, 'Stella (Neutral)', 'Birds', 2000, 'Stella_Neutral.png', {tag: 'New'}),
  P('stella-angry',   5, 'Stella (Angry)',   'Birds', 500,  'Stella_Angry.png', {tag: 'New'}),
  P('pig-neutral', 5, 'Minion Pig (Neutral)', 'Pigs', 4000, 'Minion.png'),
  P('pig-happy',   5, 'Minion Pig (Happy)',   'Pigs', 2000, 'Minion_Happy.png'),
  P('pig-injured', 5, 'Minion Pig (Injured)', 'Pigs', 1000, 'Minion_Injured.png'),
  P('pig-scared',  5, 'Minion Pig (Scared)',  'Pigs', 1000, 'Minion_Scared.png'),
  P('pig-moustache',     5, 'Moustache Pig',        'Pigs', 1000, 'Moustache.png'),
  P('king-neutral', '6', 'King Pig (Neutral)', 'Pigs', 1000, 'King.png'),
  P('king-happy',   '6', 'King Pig (Happy)',   'Pigs', 500,  'King_Happy.png'),
  P('hat-pack-1', 0, 'Plush Hat Pack 1 (Birdday, Helmet, Cowboy)',    'Hats', 1000, 'hat-pack-1.png', {price: 19.99}),
  P('hat-pack-2', 0, 'Plush Hat Pack 2 (Miner, Construction, Sombrero)', 'Hats', 500,  'hat-pack-2.png', {price: 19.99}),
  { id: 'blues-pack', size: '4', short: 'The Blues 3-Pack', name: '4" The Blues 3-Pack – Angry Birds Classic Plush', group: 'Birds',
    pcs: 1000, photo: 'TheBlues.png', price: 79.99, status: 'presale' }
];
