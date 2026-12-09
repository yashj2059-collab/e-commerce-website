/* Product data. Edit this file to add / change products.
   Images: remote Unsplash photos. If one fails to load, app.js draws a cap illustration instead.
   To use your own photos, save them in assets/images and put the path (e.g. "assets/images/cap1.jpg") in the images list. */
const U = id => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=1000&q=80';
const PH = {
  a: U('1588850561407-ed78c282e89b'), b: U('1521369909029-2afed882baee'),
  c: U('1575428652377-a2d80e2277fc'), d: U('1556306535-0f09a537f0a3'),
  e: U('1534215754734-18e55d13e346'), f: U('1572307480813-ceb0e59d8325')
};
const CATEGORIES = [
  { name: 'Baseball', blurb: 'Curved brim, everyday fit' },
  { name: 'Snapback', blurb: 'Flat brim, adjustable' },
  { name: 'Trucker', blurb: 'Mesh back, foam front' },
  { name: 'Bucket', blurb: 'Soft, wide-brim shade' },
  { name: 'Dad', blurb: 'Relaxed, low profile' }
];
const BLK = { name: 'Black', hex: '#111111' }, WHT = { name: 'White', hex: '#f5f5f3' },
      GRY = { name: 'Grey', hex: '#8a8a88' }, CHR = { name: 'Charcoal', hex: '#3c3c3b' },
      SND = { name: 'Stone', hex: '#cfcac0' },
      MOC = { name: 'Mocha', hex: '#5b4632' }, AMB = { name: 'Amber', hex: '#c8792c' }, CHP = { name: 'Champagne', hex: '#f4d9a0' };
const DESC = {
  Baseball: 'A six-panel cap with a pre-curved brim and structured front. Breathable cotton twill, moisture-wicking sweatband and an adjustable strap.',
  Snapback: 'Flat brim, high crown and a snap closure at the back. Embroidered logo, firm buckram front and a soft cotton lining.',
  Trucker: 'Foam front panel with a mesh back that keeps your head cool. Curved brim, plastic snap closure and a sweat-resistant band.',
  Bucket: 'A soft, packable bucket hat with a wide brim for sun cover. Stitched eyelets for airflow and a lightweight, washed finish.',
  Dad: 'An unstructured, low-profile cap with a washed finish and a metal-buckle strap. Gets softer with every wear.'
};
const mk = (id, name, category, price, mrp, rating, reviews, tag, imgs, colors) => ({
  id, name, category, price, mrp, rating, reviews, tag, images: imgs, colors,
  sizes: category === 'Bucket' ? ['S/M', 'L/XL'] : ['Free size'], desc: DESC[category]
});
const PRODUCTS = [
  mk(1, 'Street Classic Baseball', 'Baseball', 799, 999, 4.6, 214, 'Bestseller', [PH.a, PH.b], [BLK, MOC, CHP]),
  mk(2, 'Heritage Curve Baseball', 'Baseball', 899, 1199, 4.5, 138, 'New', [PH.b, PH.a], [MOC, SND, BLK]),
  mk(3, 'Court Washed Baseball', 'Baseball', 1099, 1399, 4.7, 96, '', [PH.c, PH.a], [GRY, BLK]),
  mk(4, 'Block Snapback', 'Snapback', 1199, 1499, 4.8, 305, 'Bestseller', [PH.d, PH.c], [BLK, AMB, WHT]),
  mk(5, 'Flatline Snapback', 'Snapback', 1399, 1799, 4.6, 120, 'New', [PH.c, PH.d], [BLK, GRY]),
  mk(6, 'Studio Snapback', 'Snapback', 1599, 1999, 4.4, 74, '', [PH.e, PH.d], [WHT, BLK, SND]),
  mk(7, 'Mesh Runner Trucker', 'Trucker', 749, 949, 4.5, 188, 'Bestseller', [PH.e, PH.f], [BLK, WHT]),
  mk(8, 'Highway Foam Trucker', 'Trucker', 849, 1099, 4.3, 91, '', [PH.f, PH.e], [MOC, BLK, WHT]),
  mk(9, 'Rider Trucker', 'Trucker', 999, 1299, 4.6, 63, 'New', [PH.a, PH.e], [CHR, BLK]),
  mk(10, 'Utility Bucket', 'Bucket', 999, 1299, 4.7, 172, 'Bestseller', [PH.b, PH.f], [MOC, SND, BLK]),
  mk(11, 'Reversible Bucket', 'Bucket', 1299, 1699, 4.5, 85, 'New', [PH.f, PH.b], [BLK, WHT]),
  mk(12, 'Nylon Fisher Bucket', 'Bucket', 1499, 1899, 4.4, 57, '', [PH.d, PH.b], [AMB, CHR]),
  mk(13, 'Washed Dad Cap', 'Dad', 699, 899, 4.6, 260, 'Bestseller', [PH.c, PH.b], [CHP, MOC, BLK]),
  mk(14, 'Linen Dad Cap', 'Dad', 899, 1149, 4.4, 79, 'New', [PH.b, PH.c], [WHT, SND]),
  mk(15, 'Corduroy Dad Cap', 'Dad', 1099, 1399, 4.7, 101, '', [PH.e, PH.c], [CHR, BLK])
];
