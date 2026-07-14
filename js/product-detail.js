/* ==========================================================
   PRODUCT-DETAIL.JS
   Menampilkan detail satu produk berdasarkan ?id= di URL.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const nameEl = document.getElementById("productName");
    if (!nameEl) return; // bukan halaman detail

    const id = Number(getQueryParam("id"));
    const products = getProducts();
    const product = products.find(p => p.id === id) || products[0];

    if (!product) return;

    document.getElementById("productImage").src = product.image;
    document.getElementById("productImage").onerror = function () { this.src = "images/products/default.svg"; };
    document.title = `ShopNow | ${product.name}`;
    nameEl.textContent = product.name;
    document.getElementById("productPrice").textContent = rupiah(product.price);
    document.getElementById("productDescription").textContent = product.description;
    document.getElementById("productStock").textContent = product.stock;

    const qtyInput = document.getElementById("quantity");
    qtyInput.max = product.stock;

    document.getElementById("minusQty").addEventListener("click", () => {
        qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
    });
    document.getElementById("plusQty").addEventListener("click", () => {
        qtyInput.value = Math.min(product.stock, Number(qtyInput.value) + 1);
    });

    const wishlistBtn = document.getElementById("wishlistBtn");
    const isWishlisted = getWishlist().some(item => item.id === product.id);
    if (isWishlisted) wishlistBtn.classList.add("active");

    wishlistBtn.addEventListener("click", () => {
        const nowActive = toggleWishlist(product);
        wishlistBtn.classList.toggle("active", nowActive);
    });

    document.getElementById("addCartBtn").addEventListener("click", () => {
        const qty = Math.max(1, Number(qtyInput.value) || 1);
        addToCart(product, qty);
    });

    document.getElementById("buyNowBtn").addEventListener("click", () => {
        if (!requireLogin()) return;
        const qty = Math.max(1, Number(qtyInput.value) || 1);
        addToCart(product, qty);
        window.location.href = "checkout.html";
    });

    renderRelatedProducts(product);
});

function renderRelatedProducts(product) {
    const container = document.getElementById("relatedProducts");
    if (!container) return;

    const related = getProducts()
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    container.innerHTML = related.map(createProductCard).join("");
    bindProductCardEvents(container);
}
