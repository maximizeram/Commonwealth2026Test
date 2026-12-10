/* Multi-product Storefront connection. Existing layout and museum are unchanged. */
(async () => {
  const c = window.CWT_SHOPIFY;
  const notice = document.querySelector('[data-view="cart"] .note');
  // Visible status line above the grid so problems show on the home page, not just the cart page.
  const bar = document.createElement('p');
  bar.id = 'shop-status';
  bar.style.cssText = 'margin:8px 0;padding:8px 12px;border:1.5px solid #1c2b34;background:#fff;font-size:.9rem';
  const anchor = document.querySelector('.collection-bar');
  if (anchor) anchor.parentNode.insertBefore(bar, anchor);
  const say = (text, isError) => {
    if (notice) notice.textContent = text;
    bar.textContent = 'Shopify: ' + text;
    bar.style.borderColor = isError ? '#d6001c' : '#1c2b34';
    if (isError) console.error('[Shopify]', text);
  };
  const hint = location.protocol === 'file:' ? ' Tip: open the site through a local web server (python3 -m http.server), not by double-clicking index.html.' : '';
  const variants = new Map();
  const issues = [];
  let cart = null, busy = false;
  const key = `cwt-shopify-cart:${c.domain}:${c.country}`;
  const fields = `id checkoutUrl totalQuantity cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } } lines(first: 100) { nodes { id quantity cost { totalAmount { amount currencyCode } } merchandise { ... on ProductVariant { id title product { title } } } } }`;
  const money = m => new Intl.NumberFormat('en-US', {style:'currency', currency:m.currencyCode}).format(Number(m.amount));
  const esc = s => String(s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  async function api(query, variables) {
    const response = await fetch(`https://${c.domain}/api/${c.apiVersion}/graphql.json`, {
      method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Storefront-Access-Token':c.publicAccessToken},
      body:JSON.stringify({query, variables})
    });
    if (!response.ok) throw new Error(`Shopify request failed (${response.status}).` + (response.status === 401 || response.status === 403 ? ' The token was rejected: use the PUBLIC Storefront token created for this store.' : ''));
    const result = await response.json();
    if (result.errors?.length) throw new Error(result.errors.map(e => e.message).join(' '));
    return result.data;
  }
  function keep(value) {
    cart = value;
    try { if (cart) localStorage.setItem(key, cart.id); else localStorage.removeItem(key); } catch (_) {}
    render();
  }
  function render() {
    document.querySelector('#cart-count').textContent = cart?.totalQuantity || 0;
    const body = document.querySelector('#cart-body');
    if (!cart?.lines.nodes.length) { body.innerHTML = '<p>Your Shopify cart is empty.</p>'; return; }
    body.innerHTML = `<table class="cart-table"><thead><tr><th>Item</th><th>Qty</th><th>Total</th><th></th></tr></thead><tbody>${cart.lines.nodes.map(l => `<tr><td>${esc(l.merchandise.product.title)}${l.merchandise.title === 'Default Title' ? '' : ' / ' + esc(l.merchandise.title)}</td><td><button data-shop-line="${esc(l.id)}" data-shop-qty="${l.quantity-1}">−</button> ${l.quantity} <button data-shop-line="${esc(l.id)}" data-shop-qty="${l.quantity+1}">+</button></td><td>${money(l.cost.totalAmount)}</td><td><button data-shop-line="${esc(l.id)}" data-shop-qty="0">Remove</button></td></tr>`).join('')}</tbody></table><p>Subtotal: ${money(cart.cost.subtotalAmount)}</p><p>Estimated total: ${money(cart.cost.totalAmount)}</p><p>Shipping and taxes are finalized at checkout.</p><button class="btn solid" data-shop-checkout>Checkout</button>`;
  }
  function decorate() {
    document.querySelectorAll('[data-add]').forEach(button => {
      const variant = variants.get(button.dataset.add);
      const connected = Boolean(variant);
      button.disabled = !connected || !variant.availableForSale;
      button.title = connected ? (variant.availableForSale ? '' : 'Unavailable in Shopify') : 'Not connected yet';
      if (connected) {
        const box = button.closest('.card, .detail');   // grid card or product page
        const title = box && box.querySelector('h3, .d-title');
        const price = box && box.querySelector('.price');
        if (title) title.textContent = variant.productTitle;
        if (price) price.textContent = money(variant.price);
        button.textContent = variant.availableForSale ? 'Add to Cart' : 'Sold out';
      }
    });
  }
  // Prevent the original demo handlers from processing commerce interactions.
  document.addEventListener('click', async event => {
    const add = event.target.closest('[data-add]');
    const change = event.target.closest('[data-shop-line]');
    const checkout = event.target.closest('[data-shop-checkout]');
    if (!add && !change && !checkout) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (busy) return;
    if (checkout) { if (cart) location.assign(cart.checkoutUrl); return; }
    busy = true; say('Updating Shopify cart…');
    try {
      let data, payload;
      if (add) {
        const variant = variants.get(add.dataset.add);
        if (!variant || !variant.availableForSale) { say('That product is not available to buy right now.', true); return; }
        if (!cart) {
          data = await api(`mutation Create($input: CartInput!) { cartCreate(input: $input) { cart { ${fields} } userErrors { message } } }`, {input:{buyerIdentity:{countryCode:c.country},lines:[{merchandiseId:variant.id,quantity:1}]}});
          payload = data.cartCreate;
        } else {
          data = await api(`mutation Add($id: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId:$id,lines:$lines) { cart { ${fields} } userErrors { message } } }`, {id:cart.id,lines:[{merchandiseId:variant.id,quantity:1}]});
          payload = data.cartLinesAdd;
        }
      } else {
        const quantity = Number(change.dataset.shopQty);
        if (quantity === 0) {
          data = await api(`mutation Remove($id: ID!, $lines: [ID!]!) { cartLinesRemove(cartId:$id,lineIds:$lines) { cart { ${fields} } userErrors { message } } }`, {id:cart.id,lines:[change.dataset.shopLine]});
          payload = data.cartLinesRemove;
        } else {
          data = await api(`mutation Update($id: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId:$id,lines:$lines) { cart { ${fields} } userErrors { message } } }`, {id:cart.id,lines:[{id:change.dataset.shopLine,quantity}]});
          payload = data.cartLinesUpdate;
        }
      }
      if (payload.userErrors.length) throw new Error(payload.userErrors.map(e => e.message).join(' '));
      if (!payload.cart) throw new Error('Cart unavailable. Reload the page to start a new cart.');
      keep(payload.cart); say('Shopify cart connected. Review final shipping and taxes at checkout.');
      if (add) location.hash = '#cart';
    } catch (error) { say(error.message + hint, true); }
    finally { busy = false; }
  }, true);
  new MutationObserver(decorate).observe(document.querySelector('#grid'), {childList:true});
  new MutationObserver(decorate).observe(document.querySelector('#detail'), {childList:true});   // product page
  addEventListener('hashchange', render);
  decorate(); render();
  if (!c.publicAccessToken) {
    say('Setup needed: add your PUBLIC Storefront token to shopify-config.js. Shopping is disabled until configured.', true);
    return;
  }
  try {
    // Load all mapped products at the same time; one unfinished product does not block the others.
    const mapped = Object.entries(c.productHandles || {}).filter(([, handle]) => handle);
    await Promise.all(mapped.map(async ([localId, handle]) => {
      const item = (window.PRODUCTS || []).find(p => p.id === localId);
      if (!item) { issues.push(`${localId}: no card with that id`); return; }
      if (item.status === 'presale') { issues.push(`${localId}: presale purchases are not enabled yet`); return; }
      try {
        const data = await api(`query Product($handle: String!, $country: CountryCode!) @inContext(country:$country) { product(handle:$handle) { title variants(first:2) { nodes { id title availableForSale price { amount currencyCode } } } } }`, {handle,country:c.country});
        if (!data.product) throw new Error('not found; check the handle and Headless publication');
        if (data.product.variants.nodes.length !== 1) throw new Error('needs exactly one variant');
        variants.set(localId, {...data.product.variants.nodes[0],productTitle:data.product.title});
        decorate();
      } catch (error) { issues.push(`${localId}: ${error.message}`); }
    }));
    let saved;
    try { saved = localStorage.getItem(key); } catch (_) {}
    if (saved) {
      const restored = await api(`query Cart($id: ID!) { cart(id:$id) { ${fields} } }`, {id:saved});
      keep(restored.cart);
    }
    decorate();
    say(`${variants.size} of ${mapped.length} mapped products connected. Unmapped products and presale purchases are disabled.${issues.length ? ' Check: ' + issues.join('; ') : ''}`, issues.length > 0);
  } catch (error) { decorate(); say(error.message + hint, true); }
})();
