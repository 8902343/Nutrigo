// ============================================================
// NutriGO demo storefront — product data
// ============================================================
const PRODUCTS = [
  {
    id: "glow",
    name: "NutriGlow",
    benefit: "Your daily glow boost — skin health",
    tag: "#C98A3E",
    img: "images/nutriglow.png",
    sizes: { pocket: { label: "Pocket · 70g / 15 candies", price: 199 }, wellness: { label: "Wellness · 140g / 30 candies", price: 349 } },
  },
  {
    id: "immune",
    name: "NutriImmune",
    benefit: "Fortify your everyday — immunity",
    tag: "#4C8B4A",
    img: "images/nutriimmune.png",
    sizes: { pocket: { label: "Pocket · 70g / 15 candies", price: 199 }, wellness: { label: "Wellness · 140g / 30 candies", price: 349 } },
  },
  {
    id: "ease",
    name: "NutriEase",
    benefit: "Stress less, smile more",
    tag: "#3E6BAE",
    img: "images/nutriease.png",
    sizes: { pocket: { label: "Pocket · 70g / 15 candies", price: 199 }, wellness: { label: "Wellness · 140g / 30 candies", price: 349 } },
  },
  {
    id: "spark",
    name: "NutriSpark+",
    benefit: "Unwrap your spark — energy",
    tag: "#D98A2E",
    img: "images/nutrispark.png",
    sizes: { pocket: { label: "Pocket · 70g / 15 candies", price: 199 }, wellness: { label: "Wellness · 140g / 30 candies", price: 349 } },
  },
];

const money = (n) => `\u09f3${n.toLocaleString("en-BD")}`;

// ============================================================
// State
// ============================================================
const selectedSize = {}; // productId -> 'pocket' | 'wellness'
PRODUCTS.forEach((p) => (selectedSize[p.id] = "pocket"));

let cart = loadCart(); // [{productId, size, qty}]

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("nutrigo_cart") || "[]");
  } catch {
    return [];
  }
}
function saveCart() {
  localStorage.setItem("nutrigo_cart", JSON.stringify(cart));
}

// ============================================================
// Render: product grid
// ============================================================
const grid = document.getElementById("productGrid");

function renderProducts() {
  grid.innerHTML = PRODUCTS.map((p) => {
    const size = selectedSize[p.id];
    const priceInfo = p.sizes[size];
    return `
      <article class="product-card" style="--tag:${p.tag}">
        <div class="product-card__img"><img src="${p.img}" alt="${p.name} pouch" /></div>
        <div class="product-card__body">
          <span class="product-card__tag">${p.name.replace("+", "")}</span>
          <h3 class="product-card__name">${p.name}</h3>
          <p class="product-card__benefit">${p.benefit}</p>
          <div class="size-toggle" role="group" aria-label="${p.name} pack size">
            <button type="button" data-product="${p.id}" data-size="pocket" class="${size === "pocket" ? "active" : ""}">Pocket 15ct</button>
            <button type="button" data-product="${p.id}" data-size="wellness" class="${size === "wellness" ? "active" : ""}">Wellness 30ct</button>
          </div>
          <div class="product-card__foot">
            <div class="product-card__price">${money(priceInfo.price)}<small>${priceInfo.label.split("·")[1].trim()}</small></div>
            <button class="btn btn--primary btn--small" data-add="${p.id}">Add to bag</button>
          </div>
        </div>
      </article>`;
  }).join("");
}
renderProducts();

grid.addEventListener("click", (e) => {
  const sizeBtn = e.target.closest("[data-size]");
  if (sizeBtn) {
    selectedSize[sizeBtn.dataset.product] = sizeBtn.dataset.size;
    renderProducts();
    return;
  }
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    addToCart(addBtn.dataset.add, selectedSize[addBtn.dataset.add]);
  }
});

// ============================================================
// Cart logic
// ============================================================
function addToCart(productId, size) {
  const existing = cart.find((l) => l.productId === productId && l.size === size);
  if (existing) existing.qty += 1;
  else cart.push({ productId, size, qty: 1 });
  saveCart();
  renderCart();
  pulseCartIcon();
}

function pulseCartIcon() {
  const btn = document.getElementById("cartToggle");
  btn.classList.remove("pulse");
  // eslint-disable-next-line no-unused-expressions
  void btn.offsetWidth; // restart animation
  btn.classList.add("pulse");
}

function changeQty(productId, size, delta) {
  const line = cart.find((l) => l.productId === productId && l.size === size);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter((l) => l !== line);
  saveCart();
  renderCart();
}

function removeLine(productId, size) {
  cart = cart.filter((l) => !(l.productId === productId && l.size === size));
  saveCart();
  renderCart();
}

function cartTotal() {
  return cart.reduce((sum, l) => {
    const p = PRODUCTS.find((pp) => pp.id === l.productId);
    return sum + p.sizes[l.size].price * l.qty;
  }, 0);
}
function cartCount() {
  return cart.reduce((n, l) => n + l.qty, 0);
}

const cartItemsEl = document.getElementById("cartItems");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const cartCountEl = document.getElementById("cartCount");

function renderCart() {
  cartCountEl.textContent = cartCount();
  cartSubtotalEl.textContent = money(cartTotal());

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="cart-empty">Your bag is empty. Go pick a variant that matches how you want to feel today.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map((l) => {
      const p = PRODUCTS.find((pp) => pp.id === l.productId);
      const info = p.sizes[l.size];
      return `
      <div class="cart-line">
        <img src="${p.img}" alt="" />
        <div class="cart-line__info">
          <strong>${p.name}</strong>
          <span>${info.label}</span>
          <div class="cart-line__qty">
            <button type="button" data-qty="-1" data-pid="${p.id}" data-size="${l.size}" aria-label="Decrease quantity">−</button>
            <span>${l.qty}</span>
            <button type="button" data-qty="1" data-pid="${p.id}" data-size="${l.size}" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="cart-line__remove" data-remove data-pid="${p.id}" data-size="${l.size}">Remove</button>
        </div>
        <div class="cart-line__price">${money(info.price * l.qty)}</div>
      </div>`;
    })
    .join("");
}
renderCart();

cartItemsEl.addEventListener("click", (e) => {
  const qtyBtn = e.target.closest("[data-qty]");
  if (qtyBtn) {
    changeQty(qtyBtn.dataset.pid, qtyBtn.dataset.size, parseInt(qtyBtn.dataset.qty, 10));
    return;
  }
  const removeBtn = e.target.closest("[data-remove]");
  if (removeBtn) {
    removeLine(removeBtn.dataset.pid, removeBtn.dataset.size);
  }
});

// ============================================================
// Cart drawer open/close
// ============================================================
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function openCart() {
  cartDrawer.classList.add("is-open");
  overlay.classList.add("is-visible");
}
function closeCart() {
  cartDrawer.classList.remove("is-open");
  overlay.classList.remove("is-visible");
}

document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
overlay.addEventListener("click", () => {
  closeCart();
  closeCheckout();
});

// ============================================================
// Checkout modal
// ============================================================
const checkoutOverlay = document.getElementById("checkoutOverlay");
const checkoutModal = document.getElementById("checkoutModal");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutSuccess = document.getElementById("checkoutSuccess");
const checkoutSummary = document.getElementById("checkoutSummary");

function openCheckout() {
  if (cart.length === 0) return;
  checkoutSummary.innerHTML =
    cart
      .map((l) => {
        const p = PRODUCTS.find((pp) => pp.id === l.productId);
        const info = p.sizes[l.size];
        return `<div class="row"><span>${p.name} — ${info.label.split("·")[0].trim()} × ${l.qty}</span><span>${money(info.price * l.qty)}</span></div>`;
      })
      .join("") + `<div class="row total"><span>Total</span><span>${money(cartTotal())}</span></div>`;

  closeCart();
  checkoutForm.hidden = false;
  checkoutSuccess.hidden = true;
  checkoutOverlay.classList.add("is-visible");
  checkoutModal.classList.add("is-open");
}
function closeCheckout() {
  checkoutOverlay.classList.remove("is-visible");
  checkoutModal.classList.remove("is-open");
}

document.getElementById("checkoutBtn").addEventListener("click", openCheckout);
document.getElementById("checkoutClose").addEventListener("click", closeCheckout);

document.getElementById("orderForm").addEventListener("submit", (e) => {
  e.preventDefault();
  checkoutForm.hidden = true;
  checkoutSuccess.hidden = false;
  cart = [];
  saveCart();
  renderCart();
});

document.getElementById("continueShopping").addEventListener("click", () => {
  closeCheckout();
});

// Escape key closes any open panel
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeCart();
    closeCheckout();
  }
});
