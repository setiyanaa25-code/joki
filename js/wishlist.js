/* ==========================================================
   WISHLIST.JS
   Render halaman Wishlist + rekomendasi produk.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const wishlistContainer = document.getElementById("wishlistContainer");
    if (!wishlistContainer) return; // bukan halaman wishlist

    renderWishlist();
    renderRecommendation();
});

function renderWishlist() {
    const wishlistContainer = document.getElementById("wishlistContainer");
    const emptyWishlist = document.getElementById("emptyWishlist");
    const wishlist = getWishlist();
    const allProducts = getProducts();

    if (wishlist.length === 0) {
        wishlistContainer.innerHTML = "";
        if (emptyWishlist) emptyWishlist.style.display = "flex";
        return;
    }
    if (emptyWishlist) emptyWishlist.style.display = "none";

    const products = wishlist
        .map(item => allProducts.find(p => p.id === item.id))
        .filter(Boolean);

    wishlistContainer.innerHTML = products.map(createProductCard).join("");
    bindProductCardEvents(wishlistContainer);

    // Setelah hapus dari wishlist, render ulang supaya kartu hilang
    wishlistContainer.addEventListener("click", (e) => {
        const btn = e.target.closest('button[data-action="toggle-wishlist"]');
        if (btn) setTimeout(renderWishlist, 50);
    });
}

function renderRecommendation() {
    const recommendEl = document.getElementById("recommendProduct");
    if (!recommendEl) return;

    const wishlist = getWishlist();
    const products = getProducts();
    const recommended = products
        .filter(p => !wishlist.some(w => w.id === p.id))
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 4);

    recommendEl.innerHTML = recommended.map(createProductCard).join("");
    bindProductCardEvents(recommendEl);
}
