/* DATA: 10 PRODUCTS */
/* Use the uploaded image path for demo product images */
const IMAGE_PATH = 'watch.jpeg';

const products = [
  { id:1, name: "Titan Neo Splash Quartz Multifunction Black Dial Watch for Men - NT1805QM04", price:7795, rating:5, img:"watch.jpeg" },
  { id:2, name: "Titan Raga Moments of Joy Analog Pink Dial Women's Watch-NP2606WM09", price:8383, rating:4, img:"watch2.jpeg" },
  { id:3, name: "Sony WF-1000XM5 Active Noise Cancelling Wireless Earbuds", price:22098, rating:5, img:"earbuds.jpeg" },
  { id:4, name: "PEXPO Stanzy ISI Double Wall Insulated Stainless Steel Tumbler 1200ml", price:1299, rating:4, img:"bottle.jpeg" },
  { id:5, name: "Sony 75\" BRAVIA 4K Ultra HD Smart Google TV (75 inches)", price:112990, rating:5, img:"tv.jpeg" },
  { id:6, name: "izzytech Snow Flake String Light – 3M", price:284, rating:4, img:"light.jpeg" },
  { id:7, name: "Cute Panda Plush with Bamboo, Kawaii Soft Stuffed Animal", price:500, rating:5, img:"doll.jpeg" },
  { id:8, name: "Selvel Dune Airtight Dry Fruit Container Tray Set - 4 Pieces", price:989, rating:5, img:"nuts.jpeg" },
  { id:9, name: "Cetaphil Gentle Skin Cleanser , Hydrating Face Wash 250ml", price:631, rating:4, img:"facewash.jpeg" },
  { id:10, name: "Dot & Key Heal, Soothe & Protect Cica Skin Care Combo", price:749, rating:5, img:"skin.jpeg" }
];

/* CART (localStorage) ================ */
let cart = JSON.parse(localStorage.getItem('bazaargo_cart') || '[]'); // each item {id, qty}

/* ================ HELPERS ================ */
function $(sel){ return document.querySelector(sel); }
function $all(sel){ return Array.from(document.querySelectorAll(sel)); }
function formatINR(n){ return '$' + Number(n).toLocaleString('en-IN'); }
function escapeHtml(str){ if(!str) return ''; return String(str).replace(/[&<>"'`=\/]/g, s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#x2F;','`':'&#x60;','=':'&#x3D;'})[s]); }
function starHtml(n){ return Array.from({length:n}).map(()=>'<i class="fa-solid fa-star"></i>').join(''); }

/* ================ RENDER FUNCTIONS ================ */
function productCardHtml(p){
  return `
    <div class="card" data-id="${p.id}">
      <img src="${p.img}" alt="${escapeHtml(p.name)}" />
      <h3>${escapeHtml(p.name)}</h3>
      <div class="stars">${starHtml(p.rating)}</div>
      <p class="price">${formatINR(p.price)}</p>
      <p class="desc" id="desc-${p.id}">${escapeHtml(p.desc)}</p>
      <span class="read-more" data-id="${p.id}">Read more</span>
      <div class="meta">
        <div><button class="btn" onclick="addToCart(${p.id})">Add to cart</button></div>
        <div><a class="btn outline" href="product.html?id=${p.id}">View</a></div>
      </div>
    </div>
  `;
}

/* ================ HOME: render discounts (choose 5) ================ */
function renderDiscounts(){
  const el = $('#discountGrid');
  if (!el) return;
  // deterministic selection (every other product)
  const discountItems = [products[0], products[2], products[4], products[6], products[8]];
  el.innerHTML = discountItems.map(p => productCardHtml(p)).join('');
  bindReadMore();
}

/* ================ PRODUCTS PAGE render ================ */
function renderProducts(list = products){
  const el = $('#productsGrid') || $('#productList');
  if (!el) return;
  el.innerHTML = list.map(p => productCardHtml(p)).join('');
  bindReadMore();
}

/* bind read-more toggles */
function bindReadMore(){
  $all('.read-more').forEach(btn=>{
    btn.onclick = function(e){
      const id = e.currentTarget.dataset.id;
      const d = document.getElementById('desc-' + id);
      if (!d) return;
      if (d.classList.contains('expanded')) {
        d.classList.remove('expanded');
        e.currentTarget.textContent = 'Read more';
      } else {
        d.classList.add('expanded');
        e.currentTarget.textContent = 'Read less';
      }
    };
  });
}

/* ================ SEARCH (products page only) ================ */
function initProductsSearch(){
  const input = $('#productSearch');
  const notFound = $('#notFound');
  if (!input) return;
  input.addEventListener('input', (e)=>{
    const q = e.target.value.trim().toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
    renderProducts(filtered);
    if (filtered.length === 0) {
      if (notFound) notFound.classList.remove('hidden');
    } else {
      if (notFound) notFound.classList.add('hidden');
    }
  });
}

/* ================ CART OPERATIONS ================ */
function saveCart(){ localStorage.setItem('bazaargo_cart', JSON.stringify(cart)); }
function updateCartCountAll(){
  const cnt = cart.reduce((s,i)=> s + i.qty, 0);
  // update possible badge elements on pages (home/products/product detail)
  $('#cartCountHome') && ($('#cartCountHome').textContent = cnt);
  $('#cartCountProducts') && ($('#cartCountProducts').textContent = cnt);
  $('#cartCountProductDetail') && ($('#cartCountProductDetail').textContent = cnt);
}

/* addToCart: increments qty if exists */
function addToCart(id){
  const found = cart.find(i => i.id === id);
  if (found) { found.qty += 1; } else { cart.push({ id, qty: 1 }); }
  saveCart();
  updateCartCountAll();
  quickToast('Added to cart');
}

/* ================ CART PAGE RENDER ================ */
function loadCartPage(){
  const box = $('#cartItems');
  if (!box) return;
  if (cart.length === 0) {
    box.innerHTML = '<p class="muted">Your cart is empty.</p>';
    $('#cartTotal') && ($('#cartTotal').textContent = formatINR(0));
    return;
  }

  let total = 0;
  const html = cart.map(item=>{
    const p = products.find(x=>x.id === item.id);
    if (!p) return '';
    const subtotal = p.price * item.qty;
    total += subtotal;
    return `
      <div class="cart-row" data-id="${p.id}">
        <div style="display:flex;gap:12px;align-items:center">
          <img src="${p.img}" alt="${escapeHtml(p.name)}" style="width:72px;height:72px;object-fit:cover;border-radius:8px" />
          <div>
            <div style="font-weight:700">${escapeHtml(p.name)}</div>
            <div class="muted">Unit: ${formatINR(p.price)}</div>
          </div>
        </div>

        <div style="text-align:right">
          <div style="font-weight:700">${formatINR(subtotal)}</div>
          <div style="margin-top:8px;display:flex;gap:8px;align-items:center;justify-content:flex-end">
            <div class="qty">
              <button onclick="changeQty(${p.id}, -1)">−</button>
              <span style="padding:0 8px">${item.qty}</span>
              <button onclick="changeQty(${p.id}, 1)">+</button>
            </div>
            <button class="btn outline" onclick="removeFromCart(${p.id})">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  box.innerHTML = html;
  $('#cartTotal') && ($('#cartTotal').textContent = formatINR(total));
}

/* change quantity */
function changeQty(id, delta){
  const idx = cart.findIndex(i => i.id === id);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx,1);
  saveCart();
  updateCartCountAll();
  loadCartPage();
}

/* remove item */
function removeFromCart(id){
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartCountAll();
  loadCartPage();
}

/* ================ PLACE ORDER ================ */
function placeOrder(){
  if (cart.length === 0) { quickToast('Cart is empty'); return; }
  // clear cart
  cart = [];
  saveCart();
  updateCartCountAll();
  // show celebration popup then redirect
  showOrderPopup(true);
}

/* ================ ORDER POPUP ================ */
function showOrderPopup(redirect=false){
  let popup = document.getElementById('orderPopup');
  if (!popup) {
    popup = document.createElement('div');
    popup.id = 'orderPopup';
    popup.className = 'order-popup';
    popup.innerHTML = `
      <div class="popup-card">
        <div class="confetti">🎉 🎊 🎉</div>
        <h2>Order Placed</h2>
        <p class="muted">Your order has been placed successfully. Thank you!</p>
        <div style="margin-top:12px">
          <button class="btn" id="popupOk">Go to Orders</button>
        </div>
      </div>
    `;
    document.body.appendChild(popup);
    popup.querySelector('#popupOk').addEventListener('click', ()=>{
      popup.classList.remove('show');
      window.location.href = 'order-success.html';
    });
    popup.addEventListener('click', (e)=>{ if (e.target === popup) popup.classList.remove('show'); });
  }
  popup.classList.add('show');
  if (redirect) {
    setTimeout(()=>{ popup.classList.remove('show'); window.location.href = 'order-success.html'; }, 1400);
  }
}

/* ================ QUICK TOAST ================ */
function quickToast(msg){
  let t = document.getElementById('bgToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'bgToast';
    t.style.position = 'fixed';
    t.style.top = '18px';
    t.style.right = '18px';
    t.style.background = 'linear-gradient(90deg,var(--accent),#6d28d9)';
    t.style.color = '#fff';
    t.style.padding = '10px 14px';
    t.style.borderRadius = '10px';
    t.style.boxShadow = '0 8px 24px rgba(15,23,42,0.12)';
    t.style.zIndex = 9999;
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  setTimeout(()=>{ t.style.opacity = '0'; }, 1400);
}

/* ================ PRODUCT DETAIL PAGE ================ */
function renderProductDetail(){
  const el = $('#productDetail');
  if (!el) return;
  const params = new URLSearchParams(location.search);
  const id = Number(params.get('id'));
  if (!id) { el.innerHTML = '<p>Product not found.</p>'; return; }
  const p = products.find(x => x.id === id);
  if (!p) { el.innerHTML = '<p>Product not found.</p>'; return; }
  el.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start">
      <div>
        <img src="${p.img}" alt="${escapeHtml(p.name)}" style="width:100%;border-radius:10px;object-fit:cover" />
      </div>
      <div>
        <h2>${escapeHtml(p.name)}</h2>
        <div class="stars">${starHtml(p.rating)}</div>
        <p class="muted" style="margin-top:8px;font-weight:700">${formatINR(p.price)}</p>
        <p style="margin-top:12px">${escapeHtml(p.desc)}</p>
        <div style="margin-top:16px">
          <button class="btn" onclick="addToCart(${p.id})">Add to cart</button>
        </div>
      </div>
    </div>
  `;
}

/* ================ LOGIN HANDLERS ================ */
function initLogin(){
  const btn = $('#saveUserBtn');
  if (!btn) return;
  btn.addEventListener('click', ()=>{
    const name = $('#usernameInput')?.value?.trim();
    if (!name) { alert('Please enter your name'); return; }
    localStorage.setItem('bazaargo_user', name);
    // redirect to home
    window.location.href = 'index.html';
  });
}

/* show user name on order page */
function updateOrderPageUser(){
  const el = $('#orderUserLine');
  if (!el) return;
  const name = localStorage.getItem('bazaargo_user') || 'Customer';
  el.innerHTML = `Thank you, <strong>${escapeHtml(name)}</strong> — we packed it with care. Tracking details will be sent to your email.`;
}

/* ================ INIT ON LOAD ================ */
document.addEventListener('DOMContentLoaded', ()=>{
  // render what's needed on each page
  renderDiscounts();     // home discounts
  renderProducts();      // products grid (if element present)
  updateCartCountAll();  // update header counts

  // attach search only on products page
  initProductsSearch();

  // product detail page
  renderProductDetail();

  // cart page
  loadCartPage();

  // login page
  initLogin();

  // order success page
  updateOrderPageUser();

  // update login links text (first name) across header links
  const user = localStorage.getItem('bazaargo_user');
  if (user) {
    $all('a.nav-link').forEach(a=>{
      if (a.href && a.href.includes('login.html')) {
        a.textContent = `Hi, ${user.split(' ')[0]}`;
      }
    });
  }

  // set year footers
  document.getElementById('yearHome')?.append(new Date().getFullYear());
  document.getElementById('yearProducts')?.append(new Date().getFullYear()); 
  
  // Place order button (cart page)
  const placeBtn = document.getElementById('placeOrderBtn');
  if (placeBtn) placeBtn.addEventListener('click', placeOrder);
});

document.addEventListener("click", (e) => {
    const btn = e.target.closest(".menu-btn");
    if (!btn) return;

    const header = btn.closest(".header");
    const nav = header.querySelector(".nav");
    nav.classList.toggle("open");
});

