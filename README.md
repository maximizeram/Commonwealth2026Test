# Commonwealth Toy Store — Angry Birds Classic proof of concept

This storefront follows the supplied 2016 BigCommerce/Artify page structure and CSS. It uses the archived Commonwealth logo and Angry Birds banner, the original black-and-white catalog controls, and the latest product photos. The catalog now spans the page without the category or price sidebar.

Double-click `Preview.command` to open the site through a local web address. This lets the YouTube player receive the page referrer it requires. Keep the Terminal window open while previewing; press Control-C there to stop the local preview.

## Storefront content

- The landing page shows the Angry Birds banner and all in-stock listings. Below the listings is a balanced three-panel row with the YouTube player, rotating Instagram post embeds, and the May the 4th artwork.
- The in-stock catalog has 19 demo listings: three each for Red Bird, Chuck, Bomb, and Minion Pig, plus one listing for King Pig, Terence, Moustache Bird, Helmet Pig, Bubbles, Matilda, and Hal. Each expression trio uses the same correctly named character photo from ProductPhotos 2.zip.
- Standard product prices are currently proof-of-concept prices of $49.99. The Blues pre-order uses the supplied TheBlues.png group photo and a proposed full price of $99.99 with a $5.00 placeholder reservation deposit. The local demo cart does not take payment or collect customer information.
- The CWT museum page includes the GeekChicDaily sample photo with the October 2010 caption.
- About, shipping and returns, contact and map, account, shopping cart, and museum pages are available from the site navigation.
- Movie and Stella products are excluded.

## Edit the catalog and ads

Edit products.js to add or change products. Each photo filename points to a file in assets/products/. Add a new image there and copy a product entry with a unique id, name, character, price, and status (stock or preorder). The same list populates the home and in-stock grids; the pre-order grid is built from entries marked preorder.

The May the 4th image is displayed in the right-hand media panel. Replace `assets/ads/may-the-fourth.png` when a different ad image is ready. The three Instagram post URLs and carousel behavior are in index.html and app.js; each post uses Instagram's official embed script.

The archived CWT logo and Angry Birds banner are reference assets and can be replaced by approved vector artwork later. Product photos remain raster to preserve photographic detail.

## Shopify handoff

This proof of concept is not connected to Shopify. It has no live store, product variant IDs, customer accounts, payment processing, or checkout. The cart is saved only in this browser. For launch, map products to Shopify variants and connect cart actions to Shopify checkout. Shopify customer accounts can handle sign-in and customer details. Keep private Admin API tokens out of browser code, and approve the real pre-order deposit, production threshold, refund policy, and reservation terms before accepting payment.
