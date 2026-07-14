/* ==========================================================
   PRODUCTS.JS
   Menampilkan produk di Home (terbaru) dan halaman Produk
   (filter kategori/harga, sorting, pencarian, pagination).
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ---------- HOME: PRODUK TERBARU ----------
    const newProductEl = document.getElementById("newProduct");
    if (newProductEl) {
        const products = getProducts();
        const latest = [...products].reverse().slice(0, 8);
        newProductEl.innerHTML = latest.map(createProductCard).join("");
        bindProductCardEvents(newProductEl);
    }

    // ---------- HALAMAN PRODUK ----------
    const productListEl = document.getElementById("productList");
    if (!productListEl) return;

    const categoryFilter = document.getElementById("categoryFilter");
    const priceFilter = document.getElementById("priceFilter");
    const sortProduct = document.getElementById("sortProduct");
    const searchInput = document.getElementById("searchInput");
    const paginationEl = document.getElementById("pagination");

    const ITEMS_PER_PAGE = 8;
    let currentPage = 1;

    // Prefill filter dari query string
    const initialCategory = getQueryParam("category");
    const initialSearch = getQueryParam("search");
    if (initialCategory && categoryFilter) categoryFilter.value = initialCategory;
    if (initialSearch && searchInput) searchInput.value = initialSearch;

    function getFilteredProducts() {
        let products = getProducts();

        const category = categoryFilter ? categoryFilter.value : "all";
        const maxPrice = priceFilter ? priceFilter.value : "all";
        const sort = sortProduct ? sortProduct.value : "default";
        const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";

        if (category !== "all") {
            products = products.filter(p => p.category === category);
        }
        if (maxPrice !== "all") {
            products = products.filter(p => p.price < Number(maxPrice));
        }
        if (keyword) {
            products = products.filter(p => p.name.toLowerCase().includes(keyword));
        }

        if (sort === "low") products.sort((a, b) => a.price - b.price);
        else if (sort === "high") products.sort((a, b) => b.price - a.price);
        else if (sort === "name") products.sort((a, b) => a.name.localeCompare(b.name));

        return products;
    }

    function renderProducts() {
        const filtered = getFilteredProducts();
        const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
        if (currentPage > totalPages) currentPage = totalPages;

        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        const pageItems = filtered.slice(start, start + ITEMS_PER_PAGE);

        if (pageItems.length === 0) {
            productListEl.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-box-open"></i>
                    <h2>Produk Tidak Ditemukan</h2>
                    <p>Coba ubah kata kunci atau filter pencarian.</p>
                </div>`;
        } else {
            productListEl.innerHTML = pageItems.map(createProductCard).join("");
            bindProductCardEvents(productListEl);
        }

        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        if (!paginationEl) return;
        if (totalPages <= 1) {
            paginationEl.innerHTML = "";
            return;
        }
        let html = "";
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="page-btn ${i === currentPage ? "active" : ""}" data-page="${i}">${i}</button>`;
        }
        paginationEl.innerHTML = html;

        paginationEl.querySelectorAll(".page-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                currentPage = Number(btn.dataset.page);
                renderProducts();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });
    }

    [categoryFilter, priceFilter, sortProduct].forEach(el => {
        if (el) el.addEventListener("change", () => { currentPage = 1; renderProducts(); });
    });

    if (searchInput) {
        searchInput.addEventListener("input", () => { currentPage = 1; renderProducts(); });
    }

    renderProducts();
});
