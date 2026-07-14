/* ==========================================================
   CART.JS
   Logika halaman Keranjang: render item, ubah qty, hapus,
   voucher diskon, dan lanjut ke checkout.
   ========================================================== */

const SHIPPING_COST = 15000;
let appliedDiscount = 0;

document.addEventListener("DOMContentLoaded", () => {
    const cartList = document.getElementById("cartList");
    if (!cartList) return; // bukan halaman cart

    renderCart();
});

function renderCart() {
    const cartList = document.getElementById("cartList");
    const emptyCart = document.getElementById("emptyCart");
    const cart = getCart();

    if (cart.length === 0) {
        cartList.innerHTML = "";
        if (emptyCart) emptyCart.style.display = "flex";
        updateSummary();
        return;
    }
    if (emptyCart) emptyCart.style.display = "none";

    cartList.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='images/products/default.svg'">
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>${rupiah(item.price)}</p>
            </div>
            <div class="qty-control">
                <button data-action="dec" data-id="${item.id}">-</button>
                <span>${item.qty}</span>
                <button data-action="inc" data-id="${item.id}">+</button>
            </div>
            <strong class="cart-item-total">${rupiah(item.price * item.qty)}</strong>
            <button class="remove-btn" data-action="remove" data-id="${item.id}">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join("");

    cartList.querySelectorAll("button[data-action]").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.dataset.id);
            const action = btn.dataset.action;
            let cart = getCart();
            const item = cart.find(i => i.id === id);
            if (!item) return;

            if (action === "inc") item.qty += 1;
            if (action === "dec") item.qty = Math.max(1, item.qty - 1);
            if (action === "remove") cart = cart.filter(i => i.id !== id);

            saveCart(cart);
            renderCart();
        });
    });

    updateSummary();
}

function updateSummary() {
    const cart = getCart();
    const subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
    const shipping = cart.length > 0 ? SHIPPING_COST : 0;
    const total = Math.max(0, subtotal + shipping - appliedDiscount);

    const subtotalEl = document.getElementById("subtotal");
    const shippingEl = document.getElementById("shipping");
    const totalEl = document.getElementById("totalPrice");

    if (subtotalEl) subtotalEl.textContent = rupiah(subtotal);
    if (shippingEl) shippingEl.textContent = rupiah(shipping);
    if (totalEl) totalEl.textContent = rupiah(total);
}

function applyVoucher() {
    const codeInput = document.getElementById("voucherCode");
    const messageEl = document.getElementById("voucherMessage");
    const code = codeInput.value.trim().toUpperCase();

    const vouchers = { "SHOP10": 0.10, "SHOP20": 0.20 };
    const cart = getCart();
    const subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);

    if (vouchers[code]) {
        appliedDiscount = Math.round(subtotal * vouchers[code]);
        messageEl.textContent = `Voucher berhasil digunakan! Diskon ${vouchers[code] * 100}%`;
        messageEl.style.color = "#16a34a";
        showToast("Voucher berhasil digunakan");
    } else {
        appliedDiscount = 0;
        messageEl.textContent = "Kode voucher tidak valid.";
        messageEl.style.color = "#dc2626";
    }
    updateSummary();
}

function goCheckout() {
    const cart = getCart();
    if (cart.length === 0) {
        showToast("Keranjang masih kosong");
        return;
    }
    if (typeof requireLogin === "function" && !requireLogin()) return;
    window.location.href = "checkout.html";
}
