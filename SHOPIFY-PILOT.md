# One-product Shopify pilot

This is a separate copy of your site. No Shopify store settings were changed.

## Configure locally

1. Use a Shopify product with exactly one variant, a real price and inventory settings. Make it available to the storefront used by your public Storefront token.
2. Open shopify-config.js in your editor. Enter your PUBLIC Storefront access token and that product's handle. Never enter an Admin API token or private Storefront token. Do not send credentials in chat.
3. The existing red-angry card is the test card. Change localProductId if you prefer a different existing card. Product title and price come from Shopify; your existing image, production-run count and badges remain local, so make sure the mapped product matches them.
4. Preview using a local web server, then upload the folder contents to your GitHub Pages repository as usual.
5. Test adding the connected product, quantity changes, removal, refresh persistence and checkout navigation. Use your store's configured test-payment method if you test an actual order; checkout can otherwise create a real charge.

## Scope

- HTML, CSS, burst assets and museum content were preserved. Only two script tags were added to index.html.
- shopify-config.js and shopify-connect.js are new.
- Only one single-variant product is connected. Other purchase buttons are disabled on purpose.
- Collection filters and search still use the local catalog. This is not yet full catalog or collections synchronization.
- Product prices use US country context by default. The cart sets buyer country to US. Change country before starting another market test; this pilot has no country selector.
- Cart data and totals come from Shopify, not the demo prices. The cart ID, including its secret key, is retained in this browser's localStorage. Do not share it or log it publicly.
- Checkout redirects to Shopify checkout. Customer accounts and production-ready preorders are not implemented.
- Existing browser demo-cart data is ignored by this integration.
- The cart display is capped at 100 lines, suitable for this single-product pilot only.
- This code has not been tested against a live product or token. Review and test before launch.

## References

https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api
https://shopify.dev/docs/api/storefront/2026-10
