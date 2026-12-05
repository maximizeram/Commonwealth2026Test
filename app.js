(() => {
  const products = window.PRODUCTS || [];
  const stock = products.filter(p => p.status === 'stock');
  const preorder = products.filter(p => p.status === 'preorder');
  const cash = n => `$${Number(n).toFixed(2)}`;
  const bag = JSON.parse(localStorage.getItem('cwt-demo-bag') || '{}');

  function art(p) {
    if (p.photo) return `<img src="assets/products/${p.photo}" alt="${p.character} plush" loading="lazy">`;
    return '';
  }
  function card(p) {
    const isPre = p.status === 'preorder';
    const price = cash(p.price);
    const action = isPre ? 'Reserve' : 'Add to Cart';
    return `<li class="${p.id}" data-card-id="${p.id}"><div class="cover">
      <div class="ProductImage QuickView"><a href="#${isPre?'preorder':'shop'}" data-quickview="${p.id}">${art(p)}</a><button class="QuickViewBtn" type="button" data-quickview="${p.id}">Quick View</button></div>
      <div class="ProductDetails"><strong><a href="#${isPre?'preorder':'shop'}" data-quickview="${p.id}">${p.name}</a></strong></div>
      <div class="ProductPriceRating"><strong>${price}</strong></div>
      <div class="ProductActionAdd"><button type="button" class="btn addToCartButton" data-add="${p.id}">${action}</button><button class="wish" type="button" data-wish="${p.id}" title="Add to Wishlist" aria-label="Add ${p.name} to wishlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.1-8.8 10.2-8.8 10.2S3.2 13.9 3.2 8.8A4.3 4.3 0 0 1 12 6.4a4.3 4.3 0 0 1 8.8 2.4Z"/></svg></button><button class="wish compare" type="button" data-compare="${p.id}" title="Compare" aria-label="Compare ${p.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h13l-3-3m3 3-3 3M17 17H4l3 3m-3-3 3-3"/></svg></button></div>
    </div></li>`;
  }
  function renderCatalog(targetId, countId, sortId) {
    const target = document.getElementById(targetId);
    const sort = document.getElementById(sortId)?.value || 'featured';
    let list = [...stock];
    if (sort === 'az') list.sort((a,b)=>a.name.localeCompare(b.name));
    if (sort === 'za') list.sort((a,b)=>b.name.localeCompare(a.name));
    if (sort === 'priceasc') list.sort((a,b)=>a.price-b.price);
    if (sort === 'pricedesc') list.sort((a,b)=>b.price-a.price);
    if (sort === 'newest') list.reverse();
    if (target) target.innerHTML = list.map(card).join('');
    const count = document.getElementById(countId);
    if (count) count.textContent = `${list.length} items`;
  }
  function renderAllCatalogs() {
    renderCatalog('home-products','home-count','home-sort');
    renderCatalog('shop-products','shop-count','sort-products');
  }
  renderAllCatalogs();
  document.querySelector('#home-sort').addEventListener('change',()=>renderCatalog('home-products','home-count','home-sort'));
  document.querySelector('#sort-products').addEventListener('change',()=>renderCatalog('shop-products','shop-count','sort-products'));
  document.querySelector('#preorder-products').innerHTML = preorder.map(card).join('');

  const pageNames = {home:'Angry Birds Classic',shop:'Angry Birds Classic',preorder:'Pre-orders & Reservations',about:'About Us',shipping:'Shipping & Returns',museum:'CWT Museum',contact:'Contact Us',account:'My Account',cart:'Shopping Cart',compare:'Compare Products',giftcert:'Gift Certificates'};
  const pages = [...document.querySelectorAll('[data-view]')];
  function route() {
    const path = (location.hash || '#home').slice(1).split('?')[0];
    const view = pageNames[path] ? path : 'home';
    pages.forEach(p=>p.classList.toggle('active',p.dataset.view===view));
    document.querySelector('#breadcrumb-current').textContent=pageNames[view];
    document.body.id=view==='home'?'home':'category';
    document.querySelector('#classic-banner').style.display='';
    document.querySelector('.PageMenu').classList.remove('menu-open');
    document.querySelector('#mobile-menu').setAttribute('aria-expanded','false');
    if(view==='cart')renderCart();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  window.addEventListener('hashchange',route); route();
  document.querySelector('#mobile-menu').addEventListener('click',e=>{
    const open=document.querySelector('.PageMenu').classList.toggle('menu-open');
    e.currentTarget.setAttribute('aria-expanded',String(open));
  });

  function knownBagEntries(){return Object.entries(bag).filter(([id,q])=>q>0&&products.some(p=>p.id===id));}
  function updateBag(){
    for(const id of Object.keys(bag))if(!products.some(p=>p.id===id))delete bag[id];
    localStorage.setItem('cwt-demo-bag',JSON.stringify(bag));
    const entries=knownBagEntries();
    const count=entries.reduce((n,[,q])=>n+q,0);
    const subtotal=entries.reduce((sum,[id,q])=>{const p=products.find(x=>x.id===id);return sum+(p.status==='preorder'?(p.deposit||p.price):p.price)*q;},0);
    document.querySelector('#top-cart-count').textContent=`(${count} Item${count===1?'':'s'})`;
    document.querySelector('#header-cart-summary').textContent=`${count} Item${count===1?'':'s'} / ${cash(subtotal)}`;
    renderCart();
  }
  function addProduct(id){
    const p=products.find(x=>x.id===id);if(!p)return;
    bag[id]=(bag[id]||0)+1;updateBag();
    const fly=document.querySelector('#cart-flyout');
    document.querySelector('#flyout-message').textContent=p.status==='preorder'?'Reservation deposit placeholder added':`${p.name} added to shopping cart`;
    fly.classList.add('open');clearTimeout(window.cwtFlyoutTimer);window.cwtFlyoutTimer=setTimeout(()=>fly.classList.remove('open'),4000);
  }
  function renderCart(){
    const host=document.querySelector('#cart-content');if(!host)return;
    const entries=knownBagEntries();
    if(!entries.length){host.innerHTML='<p>Your shopping cart is empty.</p><a class="btn" href="#shop">Continue Shopping</a>';return;}
    let subtotal=0;
    const rows=entries.map(([id,q])=>{const p=products.find(x=>x.id===id);const linePrice=p.status==='preorder'?(p.deposit||p.price):p.price;const total=linePrice*q;subtotal+=total;const priceLabel=p.status==='preorder'?`${cash(linePrice)} deposit`:`${cash(linePrice)}`;return `<tr><td>${p.name}${p.status==='preorder'?` <small>(toward ${cash(p.price)} proposed price)</small>`:''}</td><td>${priceLabel}</td><td><button data-qty="${id}" data-step="-1">−</button> ${q} <button data-qty="${id}" data-step="1">+</button></td><td>${cash(total)}</td><td><button data-remove="${id}">Remove</button></td></tr>`;}).join('');
    host.innerHTML=`<table class="cart-table"><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr></thead><tbody>${rows}</tbody><tfoot><tr><th colspan="3">Subtotal (demo prices)</th><th>${cash(subtotal)}</th><th></th></tr></tfoot></table>`;
  }
  updateBag();

  const quickview=document.querySelector('#quickview');
  function showQuickview(id){
    const p=products.find(x=>x.id===id);if(!p)return;
    quickview.innerHTML=`<div class="quickview-box"><button class="quickview-close" aria-label="Close quick view">×</button><div class="quickview-image">${art(p)}</div><div class="quickview-details"><small>${p.status==='preorder'?'PRE-ORDER':'ANGRY BIRDS CLASSIC'}</small><h2>${p.name}</h2><p>${p.status==='preorder'?'Proposed full price; checkout is not connected.':'Demo listing using the supplied product photograph.'}</p><strong>${p.status==='preorder'?`${cash(p.price)} proposed price`:`${cash(p.price)}`}</strong><p><button class="btn" data-add="${p.id}">${p.status==='preorder'?'Reserve with $5 deposit':'Add to Cart'}</button></p><p class="demo-note">Proof of concept only; checkout is not connected.</p></div></div>`;
    quickview.classList.add('visible');
  }
  function toast(text){const fly=document.querySelector('#cart-flyout');document.querySelector('#flyout-message').textContent=text;fly.classList.add('open');clearTimeout(window.cwtFlyoutTimer);window.cwtFlyoutTimer=setTimeout(()=>fly.classList.remove('open'),3500);}
  document.addEventListener('click',e=>{
    const add=e.target.closest('[data-add]');if(add){addProduct(add.dataset.add);return;}
    const qty=e.target.closest('[data-qty]');if(qty){const id=qty.dataset.qty;bag[id]=(bag[id]||0)+Number(qty.dataset.step);if(bag[id]<=0)delete bag[id];updateBag();return;}
    const remove=e.target.closest('[data-remove]');if(remove){delete bag[remove.dataset.remove];updateBag();return;}
    const quick=e.target.closest('[data-quickview]');if(quick){e.preventDefault();showQuickview(quick.dataset.quickview);return;}
    const wish=e.target.closest('[data-wish]');if(wish){toast('Wishlist connects when Shopify customer accounts are enabled.');return;}
    const compare=e.target.closest('[data-compare]');if(compare){toast('Product comparison is a preview only.');return;}
  });
  quickview.addEventListener('click',e=>{if(e.target===quickview||e.target.closest('.quickview-close'))quickview.classList.remove('visible');});
  document.querySelector('#cart-flyout-close').addEventListener('click',()=>document.querySelector('#cart-flyout').classList.remove('open'));
  document.querySelector('#search-form').addEventListener('submit',e=>{e.preventDefault();const term=document.querySelector('#search_query').value.trim().toLowerCase();const list=stock.filter(p=>`${p.name} ${p.character}`.toLowerCase().includes(term));document.querySelector('#shop-products').innerHTML=list.map(card).join('');document.querySelector('#shop-count').textContent=`${list.length} items`;document.querySelector('#sort-products').value='featured';location.hash='#shop';});

  const instagramSlides=[...document.querySelectorAll('.instagram-post-slide')];
  const instagramDots=document.querySelector('#instagram-dots');
  let instagramIndex=0;
  instagramDots.innerHTML=instagramSlides.map((_,i)=>`<button type="button" aria-label="Show Instagram post ${i+1}" class="${i===0?'active':''}" data-instagram-index="${i}"></button>`).join('');
  function setInstagram(i){instagramIndex=(i+instagramSlides.length)%instagramSlides.length;instagramSlides.forEach((slide,n)=>slide.classList.toggle('active',n===instagramIndex));instagramDots.querySelectorAll('button').forEach((dot,n)=>dot.classList.toggle('active',n===instagramIndex));}
  document.querySelector('#instagram-prev').addEventListener('click',()=>setInstagram(instagramIndex-1));
  document.querySelector('#instagram-next').addEventListener('click',()=>setInstagram(instagramIndex+1));
  instagramDots.addEventListener('click',e=>{const dot=e.target.closest('[data-instagram-index]');if(dot)setInstagram(Number(dot.dataset.instagramIndex));});
  setInterval(()=>setInstagram(instagramIndex+1),9000);
})();
