/* ==========================================================
   UTILS.JS
   Kumpulan fungsi bantu yang dipakai di seluruh halaman.
   ========================================================== */

// ---------- FORMAT RUPIAH ----------
function rupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(number || 0);
}

// ---------- TOAST ----------
function showToast(message, duration = 2500) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerHTML = message;
    toast.classList.add("show");
    clearTimeout(window.__toastTimeout);
    window.__toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, duration);
}

// ---------- STORAGE HELPERS ----------
function getProducts() {
    return JSON.parse(localStorage.getItem("products")) || [];
}
function saveProducts(products) {
    localStorage.setItem("products", JSON.stringify(products));
}

function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}
function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("user")) || null;
}
function setCurrentUser(user) {
    localStorage.setItem("user", JSON.stringify(user));
}
function logoutUser() {
    localStorage.removeItem("user");
}

function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}
function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateNavCounts();
}

function getWishlist() {
    return JSON.parse(localStorage.getItem("wishlist")) || [];
}
function saveWishlist(wishlist) {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    updateNavCounts();
}

function getOrders() {
    return JSON.parse(localStorage.getItem("orders")) || [];
}
function saveOrders(orders) {
    localStorage.setItem("orders", JSON.stringify(orders));
}

// ---------- NAVBAR COUNTERS ----------
function updateNavCounts() {
    const cartCountEl = document.getElementById("cartCount");
    const wishlistCountEl = document.getElementById("wishlistCount");

    if (cartCountEl) {
        const cart = getCart();
        cartCountEl.textContent = cart.reduce((total, item) => total + item.qty, 0);
    }
    if (wishlistCountEl) {
        wishlistCountEl.textContent = getWishlist().length;
    }
}

// ---------- CART / WISHLIST ACTIONS (dipakai lintas halaman) ----------
function addToCart(product, qty = 1) {
    const cart = getCart();
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            qty: qty
        });
    }
    saveCart(cart);
    showToast("Produk ditambahkan ke keranjang");
}

function toggleWishlist(product) {
    let wishlist = getWishlist();
    const existing = wishlist.find(item => item.id === product.id);

    if (existing) {
        wishlist = wishlist.filter(item => item.id !== product.id);
        saveWishlist(wishlist);
        showToast("Dihapus dari wishlist");
        return false;
    } else {
        wishlist.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image
        });
        saveWishlist(wishlist);
        showToast("Ditambahkan ke wishlist");
        return true;
    }
}

// ---------- REQUIRE ADMIN ----------
function guardAdmin(redirectTo = "login.html") {
    const user = getCurrentUser();
    if (!user || user.role !== "admin") {
        showToast("Akses ditolak, khusus admin");
        setTimeout(() => (window.location.href = redirectTo), 1000);
        return false;
    }
    return true;
}

// ---------- REQUIRE LOGIN ----------
function requireLogin(redirectTo = "login.html") {
    if (!getCurrentUser()) {
        showToast("Silakan login terlebih dahulu");
        setTimeout(() => (window.location.href = redirectTo), 1000);
        return false;
    }
    return true;
}

// ---------- QUERY STRING ----------
function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

// ---------- STAR RATING RENDER ----------
function renderStars(rating) {
    const full = Math.round(rating);
    let stars = "";
    for (let i = 1; i <= 5; i++) {
        stars += `<i class="fa-solid fa-star" style="opacity:${i <= full ? 1 : 0.3}"></i>`;
    }
    return stars;
}

// ---------- PRODUCT CARD (dipakai di banyak halaman) ----------
function createProductCard(product) {
    const inWishlist = getWishlist().some(item => item.id === product.id);
    return `
        <div class="product-card" data-id="${product.id}">
            <a href="product-detail.html?id=${product.id}" class="product-link">
                <div class="product-img">
                    <img src="${product.image}" alt="${product.name}" onerror="this.src='images/products/default.svg'">
                </div>
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <h3>${product.name}</h3>
                    <div class="product-rating"><i class="fa-solid fa-star"></i> ${product.rating} <small>(${product.sold} terjual)</small></div>
                    <p class="product-price">${rupiah(product.price)}</p>
                </div>
            </a>
            <div class="product-actions">
                <button class="btn-add-cart" data-action="add-cart" data-id="${product.id}">
                    <i class="fa-solid fa-cart-plus"></i> Tambah
                </button>
                <button class="btn-wishlist ${inWishlist ? "active" : ""}" data-action="toggle-wishlist" data-id="${product.id}">
                    <i class="fa-solid fa-heart"></i>
                </button>
            </div>
        </div>
    `;
}

function bindProductCardEvents(container) {
    if (!container) return;
    container.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-action]");
        if (!btn) return;
        e.preventDefault();
        const id = Number(btn.dataset.id);
        const product = getProducts().find(p => p.id === id);
        if (!product) return;

        if (btn.dataset.action === "add-cart") {
            addToCart(product, 1);
        } else if (btn.dataset.action === "toggle-wishlist") {
            const isNowInWishlist = toggleWishlist(product);
            btn.classList.toggle("active", isNowInWishlist);
        }
    });
}

// ---------- INIT ON EVERY PAGE ----------
document.addEventListener("DOMContentLoaded", updateNavCounts);
