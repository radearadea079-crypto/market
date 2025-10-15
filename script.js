// BLUESHOPP 2.0 - script.js
document.addEventListener('DOMContentLoaded', () => {
  const API_URL = 'https://fakestoreapi.com/products';

  // DOM Elements
  const productGrid = document.getElementById('product-grid');
  const loader = document.getElementById('loader');
  const errorMessage = document.getElementById('error-message');
  const searchInput = document.getElementById('searchInput');
  const categorySelect = document.getElementById('categorySelect');
  const featuredContainer = document.getElementById('featured-products');

  const cartPanel = document.getElementById('cartPanel');
  const cartToggle = document.getElementById('cartToggle');
  const closeCart = document.getElementById('closeCart');
  const cartItemsDiv = document.getElementById('cartItems');
  const cartEmpty = document.getElementById('cartEmpty');
  const cartTotal = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const cartCount = document.getElementById('cart-count');
  const whatsappBtn = document.getElementById('whatsappBtn');

  const wishlistPanel = document.getElementById('wishlistPanel');
  const wishlistToggle = document.getElementById('wishlistToggle');
  const closeWishlist = document.getElementById('closeWishlist');
  const wishlistItemsDiv = document.getElementById('wishlistItems');
  const wishlistEmpty = document.getElementById('wishlistEmpty');
  const wishCount = document.getElementById('wish-count');
  const wishTotal = document.getElementById('wishTotal');

  const toastContainer = document.getElementById('toast-container');

  const productModal = document.getElementById('productModal');
  const modalImage = document.getElementById('modal-image');
  const modalName = document.getElementById('modal-product-name');
  const modalPrice = document.getElementById('modal-price');
  const modalDesc = document.getElementById('modal-description');
  const modalCategory = document.getElementById('modal-category');
  const modalRating = document.getElementById('modal-rating');
  const modalAddCart = document.getElementById('modal-add-cart');
  const modalWish = document.getElementById('modal-wish');
  const closeModal = document.getElementById('closeModal');

  const themeToggle = document.getElementById('themeToggle');
  const loginBtn = document.getElementById('loginBtn');
  const loginModal = document.getElementById('loginModal');
  const loginSubmit = document.getElementById('loginSubmit');
  const loginName = document.getElementById('loginName');
  const closeLoginModal = document.getElementById('closeLoginModal');
  const yearSpan = document.getElementById('year');

  const applyFilters = document.getElementById('applyFilters');
  const resetFilters = document.getElementById('resetFilters');
  const clearSearch = document.getElementById('clearSearch');
  const priceMin = document.getElementById('priceMin');
  const priceMax = document.getElementById('priceMax');
  const ratingSelect = document.getElementById('ratingSelect');
  const sortSelect = document.getElementById('sortSelect');

  // WA Contact
  const whatsappContactBtn = document.getElementById('whatsappContactBtn');

  // State
  let products = [];
  let displayed = [];
  let cart = JSON.parse(localStorage.getItem('blueshopp_cart') || '[]');
  let wishlist = JSON.parse(localStorage.getItem('blueshopp_wish') || '[]');
  let user = JSON.parse(localStorage.getItem('blueshopp_user') || 'null');
  let currentModalId = null;

  yearSpan && (yearSpan.textContent = new Date().getFullYear());
  if(user) loginBtn.textContent = `Hi, ${user.name}`;

  // Theme
  const savedTheme = localStorage.getItem('blueshopp_theme');
  if(savedTheme==='dark') document.body.classList.add('dark');
  themeToggle && themeToggle.addEventListener('click', ()=>{
    document.body.classList.toggle('dark');
    localStorage.setItem('blueshopp_theme', document.body.classList.contains('dark')?'dark':'light');
  });

  // Helpers
  const formatIDR = n => 'Rp ' + Math.round(n*15000).toLocaleString('id-ID');
  const truncate = (s,n)=>s&&s.length>n?s.slice(0,n)+'…':s||'';
  const capitalize = s=>String(s||'').replace(/(^|\s)\S/g,t=>t.toUpperCase());
  const escapeHtml = s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  // Toast
  function showToast(msg, timeout=2200){
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    toastContainer.appendChild(t);
    setTimeout(()=> t.remove(), timeout);
  }

  // Persist
  function persistCart(){ localStorage.setItem('blueshopp_cart', JSON.stringify(cart)); }
  function persistWish(){ localStorage.setItem('blueshopp_wish', JSON.stringify(wishlist)); }

  // Fetch
  async function fetchProducts(){
    loader.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    try{
      const res = await fetch(API_URL);
      if(!res.ok) throw new Error('Fetch failed');
      products = await res.json();
      products = products.map(p=>({...p,id:Number(p.id)}));
      displayed = products.slice();
      populateCategories(products);
      displayFeatured(products);
      renderProducts(displayed);
    }catch(e){
      console.error(e);
      errorMessage.classList.remove('hidden');
    }finally{
      loader.classList.add('hidden');
    }
  }

  function populateCategories(list){
    const cats = Array.from(new Set(list.map(p=>p.category)));
    categorySelect.innerHTML = `<option value="all">Semua</option>`;
    cats.forEach(c=>{
      const opt = document.createElement('option');
      opt.value=c;
      opt.textContent=capitalize(c);
      categorySelect.appendChild(opt);
    });
  }

  function displayFeatured(list){
    featuredContainer.innerHTML='';
    list.slice(0,6).forEach(p=>{
      const btn=document.createElement('button');
      btn.className='featured-item';
      btn.innerHTML=`<img src="${p.image}" alt=""><div><small class="muted">${p.category}</small><div title="${escapeHtml(p.title)}">${truncate(p.title,28)}</div></div>`;
      btn.addEventListener('click',()=> openModal(p.id));
      featuredContainer.appendChild(btn);
    });
  }

  function renderProducts(list){
    productGrid.innerHTML='';
    if(!list.length){
      document.getElementById('resultsInfo').textContent='Tidak ada produk cocok.';
      return;
    }
    document.getElementById('resultsInfo').textContent=`Menampilkan ${list.length} produk`;
    list.forEach(p=>{
      const el=document.createElement('article');
      el.className='card';
      el.innerHTML=`
        <div class="card-img"><img src="${p.image}" alt="${escapeHtml(p.title)}"></div>
        <div>
          <p class="title" title="${escapeHtml(p.title)}">${truncate(p.title,60)}</p>
          <div class="meta"><small class="muted">${capitalize(p.category)}</small><span class="price">${formatIDR(p.price)}</span></div>
          <p class="muted" style="margin-top:6px;">Rating: ${(p.rating?.rate||0)} (${p.rating?.count||0})</p>
        </div>
        <div class="card-actions">
          <button class="small-btn add-cart" data-id="${p.id}"><i class="fa fa-cart-plus"></i> Keranjang</button>
          <button class="small-btn add-wish" data-id="${p.id}"><i class="fa fa-heart"></i> Wishlist</button>
          <button class="small-btn view-detail" data-id="${p.id}"><i class="fa fa-eye"></i> Detail</button>
        </div>
      `;
      productGrid.appendChild(el);
    });
  }

  // Cart
  function addToCart(id,qty=1,animate=true){
    const prod = products.find(p=>p.id==id);
    if(!prod) return;
    const idx = cart.findIndex(c=>c.id==id);
    if(idx!==-1) cart[idx].quantity += qty;
    else cart.push({id:prod.id,title:prod.title,price:prod.price,image:prod.image,quantity:qty});
    persistCart();
    updateCartUI(animate);
    showToast(truncate(prod.title,30)+' ditambahkan ke keranjang');
  }
  function removeFromCart(id){ cart=cart.filter(i=>i.id!=id); persistCart(); updateCartUI(); showToast('Item dihapus dari keranjang'); }
  function changeQty(id,delta){ const it=cart.find(c=>c.id==id); if(!it) return; it.quantity=Math.max(1,it.quantity+delta); persistCart(); updateCartUI(); }
  function updateCartUI(animate=true){
    cartCount.textContent=cart.reduce((s,i)=>s+i.quantity,0);
    if(!cart.length){ cartItemsDiv.innerHTML=''; cartEmpty.classList.remove('hidden'); cartTotal.textContent='Rp 0'; return; }
    cartEmpty.classList.add('hidden'); cartItemsDiv.innerHTML='';
    cart.forEach(item=>{
      const node=document.createElement('div');
      node.className='cart-item';
      node.innerHTML=`
        <img src="${item.image}" alt="${escapeHtml(item.title)}">
        <div class="info">
          <div class="title">${truncate(item.title,60)}</div>
          <div class="price">${formatIDR(item.price)}</div>
          <div style="display:flex;align-items:center;gap:.6rem;margin-top:.4rem">
            <div class="qty-control">
              <button class="qty-decrease" data-id="${item.id}">−</button>
              <span class="muted">Qty: ${item.quantity}</span>
              <button class="qty-increase" data-id="${item.id}">+</button>
            </div>
            <button class="remove-item-btn" data-id="${item.id}">Hapus</button>
          </div>
        </div>
      `;
      cartItemsDiv.appendChild(node);
      if(animate) node.animate([{transform:'translateY(8px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:220,easing:'ease-out'});
    });
    const total=cart.reduce((s,i)=>s+i.price*i.quantity,0);
    cartTotal.textContent=formatIDR(total);
  }

  // Wishlist
  function addToWish(id){ if(wishlist.includes(id)){ wishlist=wishlist.filter(x=>x!==id); showToast('Dihapus dari wishlist'); } else { wishlist.push(id); showToast('Ditambahkan ke wishlist'); } persistWish(); updateWishUI(); }
  function updateWishUI(){ wishCount.textContent=wishlist.length; renderWishlistItems(); }
  function renderWishlistItems(){
    wishlistItemsDiv.innerHTML='';
    if(!wishlist.length){ wishlistEmpty.classList.remove('hidden'); wishTotal.textContent='0'; return; }
    wishlistEmpty.classList.add('hidden');
    wishlist.forEach(id=>{
      const p=products.find(x=>x.id==id);
      if(!p) return;
      const node=document.createElement('div');
      node.className='cart-item';
      node.innerHTML=`
        <img src="${p.image}" alt="${escapeHtml(p.title)}">
        <div class="info">
          <div class="title">${truncate(p.title,60)}</div>
          <div class="price">${formatIDR(p.price)}</div>
          <div style="margin-top:.5rem;display:flex;gap:.5rem">
            <button class="small-btn wish-add-cart" data-id="${p.id}">Tambah ke Keranjang</button>
            <button class="remove-item-btn wish-remove" data-id="${p.id}">Hapus</button>
          </div>
        </div>
      `;
      wishlistItemsDiv.appendChild(node);
    });
    wishTotal.textContent=wishlist.length;
  }

  // Modal
  function openModal(id){
    const p=products.find(x=>x.id==id);
    if(!p) return;
    currentModalId=id;
    modalImage.src=p.image;
    modalName.textContent=p.title;
    modalDesc.textContent=p.description;
    modalPrice.textContent=formatIDR(p.price);
    modalCategory.textContent=`Kategori: ${capitalize(p.category)}`;
    modalRating.textContent=`Rating: ${(p.rating?.rate||0)} (${p.rating?.count||0})`;
    productModal.classList.add('open');
    productModal.setAttribute('aria-hidden','false');
  }
  function closeModalFunc(){ productModal.classList.remove('open'); productModal.setAttribute('aria-hidden','true'); currentModalId=null; }

  // Event Delegation
  productGrid.addEventListener('click',(e)=>{
    const add=e.target.closest('.add-cart');
    const wish=e.target.closest('.add-wish');
    const view=e.target.closest('.view-detail');
    if(add){ addToCart(Number(add.dataset.id)); return; }
    if(wish){ addToWish(Number(wish.dataset.id)); return; }
    if(view){ openModal(Number(view.dataset.id)); return; }
    const card=e.target.closest('.card');
    if(card){ const btn=card.querySelector('.view-detail'); if(btn) openModal(Number(btn.dataset.id)); }
  });

  // Cart panel
  cartToggle && cartToggle.addEventListener('click',()=>{ cartPanel.classList.toggle('open'); cartPanel.setAttribute('aria-hidden',!cartPanel.classList.contains('open')); wishlistPanel.classList.remove('open'); });
  closeCart && closeCart.addEventListener('click',()=>cartPanel.classList.remove('open'));
  cartItemsDiv.addEventListener('click',(e)=>{
    const remove=e.target.closest('.remove-item-btn');
    const inc=e.target.closest('.qty-increase');
    const dec=e.target.closest('.qty-decrease');
    if(remove){ removeFromCart(Number(remove.dataset.id)); return; }
    if(inc){ changeQty(Number(inc.dataset.id),1); return; }
    if(dec){ changeQty(Number(dec.dataset.id),-1); return; }
  });

  // Wishlist panel
  wishlistToggle && wishlistToggle.addEventListener('click',()=>{ wishlistPanel.classList.toggle('open'); wishlistPanel.setAttribute('aria-hidden',!wishlistPanel.classList.contains('open')); cartPanel.classList.remove('open'); renderWishlistItems(); });
  closeWishlist && closeWishlist.addEventListener('click',()=>wishlistPanel.classList.remove('open'));
  wishlistItemsDiv.addEventListener('click',(e)=>{
    const add=e.target.closest('.wish-add-cart');
    const remove=e.target.closest('.wish-remove');
    if(add){ addToCart(Number(add.dataset.id)); wishlist=wishlist.filter(x=>x!==Number(add.dataset.id)); persistWish(); updateWishUI(); return; }
    if(remove){ wishlist=wishlist.filter(x=>x!==Number(remove.dataset.id)); persistWish(); updateWishUI(); return; }
  });

  // Modal buttons
  modalAddCart && modalAddCart.addEventListener('click',()=>{ if(currentModalId) addToCart(currentModalId); closeModalFunc(); });
  modalWish && modalWish.addEventListener('click',()=>{ if(currentModalId) addToWish(currentModalId); });
  closeModal && closeModal.addEventListener('click',closeModalFunc);
  productModal.addEventListener('click',(e)=>{ if(e.target===productModal) closeModalFunc(); });

  // Filters
  function applyAllFilters(){
    const q=(searchInput.value||'').trim().toLowerCase();
    const cat=categorySelect.value;
    const min=Number(priceMin.value)||0;
    const max=Number(priceMax.value)||Infinity;
    const minRating=Number(ratingSelect.value)||0;

    let list=products.filter(p=>{
      const price=Math.round(p.price*15000);
      const matchesQuery=!q||p.title.toLowerCase().includes(q)||p.category.toLowerCase().includes(q);
      const matchesCat=cat==='all'||p.category===cat;
      const matchesPrice=price>=min&&price<=max;
      const matchesRating=(p.rating?.rate||0)>=minRating;
      return matchesQuery && matchesCat && matchesPrice && matchesRating;
    });

    const s=sortSelect.value;
    if(s==='price-asc') list.sort((a,b)=>a.price-b.price);
    if(s==='price-desc') list.sort((a,b)=>b.price-a.price);
    if(s==='rating-desc') list.sort((a,b)=> (b.rating?.rate||0) - (a.rating?.rate||0));
    displayed=list;
    renderProducts(displayed);
  }
  applyFilters && applyFilters.addEventListener('click',applyAllFilters);
  resetFilters && resetFilters.addEventListener('click',()=>{
    categorySelect.value='all'; priceMin.value=0; priceMax.value=1000000; ratingSelect.value=0; sortSelect.value='relevance'; searchInput.value='';
    applyAllFilters();
  });
  searchInput && searchInput.addEventListener('input',()=>{ if(window._searchDeb) clearTimeout(window._searchDeb); window._searchDeb=setTimeout(()=>applyAllFilters(),220); });
  clearSearch && clearSearch.addEventListener('click',()=>{ searchInput.value=''; applyAllFilters(); });

  // Checkout & WA Cart
  checkoutBtn && checkoutBtn.addEventListener('click',()=>{
    if(!cart.length){ showToast('Keranjang kosong'); return; }
    showToast('Ini demo: lanjutkan ke pembayaran (tidak aktif).');
  });
  whatsappBtn && whatsappBtn.addEventListener('click',()=>{
    if(!cart.length){ showToast('Keranjang kosong'); return; }
    let message='Halo, saya ingin membeli:%0A';
    cart.forEach(i=> message+=`${i.title} (Qty:${i.quantity}) - ${formatIDR(i.price)}%0A`);
    const waNumber='628123456789';
    const url=`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    window.open(url,'_blank');
  });

  // WA Contact Page
  if(whatsappContactBtn){
    whatsappContactBtn.addEventListener('click',(e)=>{
      e.preventDefault();
      const baseUrl='https://wa.me/628123456789';
      let message='Halo BLUESHOPP, saya ingin bertanya.';
      const contactForm=document.querySelector('form');
      if(contactForm){
        const name=contactForm.querySelector('input[type="text"]')?.value||'';
        const email=contactForm.querySelector('input[type="email"]')?.value||'';
        const msg=contactForm.querySelector('textarea')?.value||'';
        if(name||email||msg) message=`Halo BLUESHOPP,%0ANama: ${name}%0AEmail: ${email}%0APesan: ${msg}`;
      }
      const url=`${baseUrl}?text=${encodeURIComponent(message)}`;
      window.open(url,'_blank');
    });
  }

  // Login
  loginBtn && loginBtn.addEventListener('click',()=>{ loginModal.classList.add('open'); loginModal.setAttribute('aria-hidden','false'); });
  closeLoginModal && closeLoginModal.addEventListener('click',()=>{ loginModal.classList.remove('open'); loginModal.setAttribute('aria-hidden','true'); });
  loginSubmit && loginSubmit.addEventListener('click',()=>{
    const name=(loginName&&loginName.value||'').trim();
    if(!name){ showToast('Masukkan nama atau email'); return; }
    user={name};
    localStorage.setItem('blueshopp_user',JSON.stringify(user));
    loginBtn.textContent=`Hi, ${user.name}`;
    loginModal.classList.remove('open');
    showToast(`Selamat datang, ${user.name}`);
  });

  // ESC keyboard
  document.addEventListener('keydown',(e)=>{
    if(e.key==='Escape'){
      closeModalFunc();
      cartPanel.classList.remove('open');
      wishlistPanel.classList.remove('open');
      loginModal.classList.remove('open');
    }
  });

  // Init
  function initFromLocal(){ updateCartUI(false); updateWishUI(); }
  initFromLocal();
  fetchProducts();
});
