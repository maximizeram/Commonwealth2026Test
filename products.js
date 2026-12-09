/* CATALOG — edit here. One line per product.
   pcs   = total production run (rarity badge). Price is placeholder, set by run size unless you give `price`.
   photo = filename in assets/products/ (leave '' for a "photo coming soon" tile).
   tag   = optional ribbon: 'New' (Rare is added automatically when pcs <= 500).
   status: 'stock' shows on Home / Angry Birds; 'presale' shows on the Presale page.  */
const PRICE_BY_PCS = {4000: 29.99, 2000: 34.99, 1000: 39.99, 500: 49.99};
const P = (id, size, name, group, pcs, photo, extra = {}) => ({
  id, group, pcs, photo, status: 'stock',
  name: `${size ? size + '" ' : ''}${name} – Angry Birds${group === 'Hats' ? '' : ' Classic Plush'}`,
  price: PRICE_BY_PCS[pcs] || 39.99, ...extra
});
window.PRODUCTS = [
  P('red-angry',   5, 'Red (Angry)',       'Birds', 4000, 'Red.png'),
  P('red-happy',   5, 'Red (Happy)',       'Birds', 2000, 'Red.png'),
  P('red-injured', 5, 'Red (Injured)',     'Birds', 1000, 'Red.png'),
  P('chuck-angry',   5, 'Chuck (Angry)',   'Birds', 4000, 'Chuck.png'),
  P('chuck-happy',   5, 'Chuck (Happy)',   'Birds', 2000, 'Chuck.png'),
  P('chuck-injured', 5, 'Chuck (Injured)', 'Birds', 1000, 'Chuck.png'),
  P('bomb-angry',   5, 'Bomb (Angry)',     'Birds', 4000, 'Bomb.png'),
  P('bomb-happy',   5, 'Bomb (Happy)',     'Birds', 2000, 'Bomb.png'),
  P('bomb-ability', 5, 'Bomb Exploding',   'Birds', 500,  'Bomb.png', {tag: 'New'}),
  P('matilda-angry',   5, 'Matilda (Angry)',   'Birds', 2000, 'Matilda.png'),
  P('matilda-ability', 5, 'Matilda (Ability)', 'Birds', 500,  'Matilda.png'),
  P('hal',      5, 'Hal',      'Birds', 1000, 'Hal.png'),
  P('terence',  '6.5', 'Terence',  'Birds', 1000, 'Terence.png'),
  P('bubbles',  '3.5', 'Bubbles',  'Birds', 1000, 'Bubbles.png'),
  P('stella-neutral', 5, 'Stella (Neutral)', 'Birds', 2000, 'Stella.png', {tag: 'New'}),
  P('stella-angry',   5, 'Stella (Angry)',   'Birds', 500,  'Stella.png', {tag: 'New'}),
  P('pig-neutral', 5, 'Minion Pig (Neutral)', 'Pigs', 4000, 'Minion.png'),
  P('pig-happy',   5, 'Minion Pig (Happy)',   'Pigs', 2000, 'Minion.png'),
  P('pig-injured', 5, 'Minion Pig (Injured)', 'Pigs', 1000, 'Minion.png'),
  P('pig-scared',  5, 'Minion Pig (Scared)',  'Pigs', 1000, 'Minion.png'),
  P('pig-moustache',     5, 'Moustache Pig',        'Pigs', 1000, 'Moustache.png'),
  P('king-neutral', '6', 'King Pig (Neutral)', 'Pigs', 1000, 'King.png'),
  P('king-happy',   '6', 'King Pig (Happy)',   'Pigs', 500,  'King.png'),
  P('hat-pack-1', 0, 'Plush Hat Pack 1 (Birdday, Helmet, Cowboy)',    'Hats', 1000, 'hat-pack-1.png', {price: 19.99}),
  P('hat-pack-2', 0, 'Plush Hat Pack 2 (Miner, Construction, Sombrero)', 'Hats', 500,  'hat-pack-2.png', {price: 19.99}),
  { id: 'blues-pack', name: '4" The Blues 3-Pack – Angry Birds Classic Plush', group: 'Birds',
    pcs: 1000, photo: 'TheBlues.png', price: 79.99, status: 'presale' }
];
