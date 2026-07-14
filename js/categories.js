/* ==========================================================
   CATEGORIES.JS
   Menampilkan daftar kategori di halaman Home.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("categoryContainer");
    if (!container) return;

    const categoryIcons = {
        "Fashion": "fa-shirt",
        "Sepatu": "fa-shoe-prints",
        "Elektronik": "fa-plug",
        "Gadget": "fa-mobile-screen",
        "Aksesoris": "fa-glasses"
    };

    const products = getProducts();
    const categories = [...new Set(products.map(p => p.category))];

    container.innerHTML = categories.map(cat => `
        <a href="products.html?category=${encodeURIComponent(cat)}" class="category-card">
            <i class="fa-solid ${categoryIcons[cat] || "fa-tag"}"></i>
            <span>${cat}</span>
        </a>
    `).join("");
});
