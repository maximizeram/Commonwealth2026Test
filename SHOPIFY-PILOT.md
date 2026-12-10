# Multi-product Shopify connection

This is a separate copy of your site. No Shopify store settings were changed.

## Configure locally

1. Create one single-variant Shopify product per existing card, with its real price and inventory. Publish each to Headless.
2. Open shopify-config.js. Copy your existing PUBLIC Storefront token into publicAccessToken. Add each Shopify handle beside its matching local ID in productHandles. Keep blank entries for unfinished products. Never use an Admin or private token.
3. Red's verified handle is prefilled. All 25 regular cards have mapping entries. Titles, prices and purchase availability come from Shopify. Images, production-run counts, badges, search and categories remain local. Match each handle carefully to its card.
4. Preview using a local web server, then upload the folder contents to your GitHub Pages repository as usual.
5. Test adding the connected product, quantity changes, removal, refresh persistence and checkout navigation. Use your store's configured test-payment method if you test an actual order; checkout can otherwise create a real charge.

## Scope

- HTML, CSS, burst assets and museum content were preserved. Only two script tags were added to index.html.
- shopify-config.js and shopify-connect.js are new.
- Multiple single-variant products can share one cart. Unmapped or failed products have disabled buttons. Each product loads independently. Presale purchases remain disabled, even if a mapping is added.
- Collection filters and search still use the local catalog. This is not yet full catalog or collections synchronization.
- Product prices use US country context by default. The cart sets buyer country to US. Change country before starting another market test; this pilot has no country selector.
- Cart data and totals come from Shopify, not the demo prices. The cart ID, including its secret key, is retained in this browser's localStorage. Do not share it or log it publicly.
- Checkout redirects to Shopify checkout. Customer accounts and production-ready preorders are not implemented.
- Existing browser demo-cart data is ignored by this integration.
- Cart display is capped at 100 lines, sufficient for the current 25-card single-variant catalog. Expand pagination before growing beyond that.
- The merchant tested the earlier Red-only version through checkout. This expanded version has not been tested live. Test two DIFFERENT products together, quantity changes, removal, refresh and checkout before launch.
- When upgrading, replace shopify-connect.js and shopify-config.js and copy your existing public token into the new configuration. Keep the script tags already added to index.html. No CSS or asset replacement is needed for an existing pilot installation.

## References

https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api
https://shopify.dev/docs/api/storefront/2026-10
