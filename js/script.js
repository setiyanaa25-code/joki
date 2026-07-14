/* ==========================================================
   SCRIPT.JS
   Logika umum navbar: toggle Login/Profil & search box.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const user = typeof getCurrentUser === "function" ? getCurrentUser() : JSON.parse(localStorage.getItem("user"));
    const profileLink = document.getElementById("profileLink");
    const loginLink = document.getElementById("loginLink");

    if (profileLink && loginLink) {
        if (user) {
            profileLink.style.display = "inline-block";
            loginLink.style.display = "none";
        } else {
            profileLink.style.display = "none";
            loginLink.style.display = "inline-block";
        }

        profileLink.addEventListener("click", function (e) {
            if (!localStorage.getItem("user")) {
                e.preventDefault();
                showToast("Silakan login terlebih dahulu");
                setTimeout(() => (window.location.href = "login.html"), 1000);
            }
        });
    }

    // ---------- SEARCH BOX ----------
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        const doSearch = () => {
            const keyword = searchInput.value.trim();
            if (keyword.length === 0) return;
            window.location.href = "products.html?search=" + encodeURIComponent(keyword);
        };

        searchInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") doSearch();
        });

        const searchBtn = searchInput.parentElement.querySelector("button");
        if (searchBtn) {
            searchBtn.addEventListener("click", doSearch);
        }

        // Prefill kalau di halaman produk & ada query search
        const existingKeyword = getQueryParam ? getQueryParam("search") : null;
        if (existingKeyword) searchInput.value = existingKeyword;
    }
});

// Dipanggil dari tombol search inline (onclick="searchProduct()")
function searchProduct() {
    const searchInput = document.getElementById("searchInput");
    if (!searchInput) return;
    const keyword = searchInput.value.trim();
    if (keyword.length === 0) return;
    window.location.href = "products.html?search=" + encodeURIComponent(keyword);
}
