/* ==========================================================
   CHECKOUT.JS
   Ringkasan pesanan, ongkir per kota, metode pembayaran,
   dan proses pembuatan pesanan.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const checkoutForm = document.getElementById("checkoutForm");
    if (!checkoutForm) return;

    if (typeof requireLogin === "function") requireLogin();

    const cart = getCart();
    if (cart.length === 0) {
        showToast("Keranjang kosong, kembali ke halaman produk");
        setTimeout(() => (window.location.href = "products.html"), 1200);
        return;
    }

    // Prefill dari data user yang login
    const user = getCurrentUser();
    if (user) {
        document.getElementById("customerName").value = user.name || "";
        document.getElementById("phone").value = user.phone || "";
        document.getElementById("email").value = user.email || "";
        if (user.address && user.address !== "-") {
            document.getElementById("address").value = user.address;
        }
    }

    loadCheckoutItems();

    document.getElementById("city").addEventListener("change", updateTotal);

    document.querySelectorAll("input[name='payment']").forEach(radio => {
        radio.addEventListener("change", () => {
            const qrisBox = document.getElementById("qrisBox");
            qrisBox.style.display = radio.value === "QRIS" && radio.checked ? "block" : "none";
        });
    });

    checkoutForm.addEventListener("submit", handleSubmitOrder);
});

function loadCheckoutItems() {
    const container = document.getElementById("checkoutItems");
    const cart = getCart();
    let subtotal = 0;

    container.innerHTML = cart.map(item => {
        const total = item.price * item.qty;
        subtotal += total;
        return `
            <div class="checkout-item-row">
                <span>${item.name} <small>x${item.qty}</small></span>
                <strong>${rupiah(total)}</strong>
            </div>`;
    }).join("");

    document.getElementById("checkoutSubtotal").textContent = rupiah(subtotal);
    updateTotal();
}

function updateTotal() {
    const cart = getCart();
    const subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
    const cityEl = document.getElementById("city");
    const shipping = cityEl ? Number(cityEl.value) || 0 : 0;
    const discount = 0;
    const total = subtotal + shipping - discount;

    document.getElementById("checkoutShipping").textContent = rupiah(shipping);
    document.getElementById("checkoutDiscount").textContent = rupiah(discount);
    document.getElementById("checkoutTotal").textContent = rupiah(total);
}

function handleSubmitOrder(e) {
    e.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const address = document.getElementById("address").value.trim();

    if (!name || !phone || !email || !address) {
        showToast("Lengkapi data terlebih dahulu!");
        return;
    }

    const cart = getCart();
    const subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
    const shipping = Number(document.getElementById("city").value) || 0;
    const discount = 0;
    const total = subtotal + shipping - discount;

    const payment = document.querySelector("input[name='payment']:checked").value;
    const shippingMethod = document.querySelector("input[name='shipping']:checked").value;

    const orders = getOrders();
    const invoice = "INV-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + String(orders.length + 1).padStart(3, "0");

    const order = {
        invoice,
        customer: name,
        phone,
        email,
        address,
        date: new Date().toLocaleDateString("id-ID"),
        items: cart,
        subtotal,
        shipping,
        discount,
        total,
        payment,
        shippingMethod,
        status: "Diproses"
    };

    orders.push(order);
    saveOrders(orders);
    saveCart([]);

    showToast("Pesanan berhasil dibuat!");
    setTimeout(() => {
        window.location.href = "success.html";
    }, 1200);
}
