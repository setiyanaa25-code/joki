/* ==========================================================
   ADMIN.JS
   Dashboard admin: statistik, tabel produk & pesanan singkat.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("productTable")) return;
    guardAdmin();

    renderStats();
    renderProductTable();
    renderOrderTable();

    document.getElementById("adminLogout")?.addEventListener("click", (e) => {
        e.preventDefault();
        logoutUser();
        window.location.href = "login.html";
    });

    // ---------- MODAL TAMBAH PRODUK ----------
    const modal = document.getElementById("productModal");
    document.getElementById("addProductBtn").addEventListener("click", () => modal.classList.add("open"));
    document.getElementById("closeModal").addEventListener("click", () => modal.classList.remove("open"));

    document.getElementById("productForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const products = getProducts();
        const newProduct = {
            id: products.length ? Math.max(...products.map(p => p.id)) + 1 : 1,
            name: document.getElementById("productName").value.trim(),
            category: document.getElementById("productCategory").value.trim(),
            price: Number(document.getElementById("productPrice").value),
            stock: Number(document.getElementById("productStock").value),
            image: document.getElementById("productImage").value.trim() || "images/products/default.svg",
            description: "-",
            rating: 4.5,
            sold: 0
        };
        products.push(newProduct);
        saveProducts(products);

        modal.classList.remove("open");
        e.target.reset();
        renderProductTable();
        renderStats();
        showToast("Produk berhasil ditambahkan");
    });
});

function renderStats() {
    const products = getProducts();
    const orders = getOrders();
    const users = getUsers().filter(u => u.role !== "admin");
    const revenue = orders.reduce((total, o) => total + (o.total || 0), 0);

    document.getElementById("totalProduct").textContent = products.length;
    document.getElementById("totalOrder").textContent = orders.length;
    document.getElementById("totalUser").textContent = users.length;
    document.getElementById("totalRevenue").textContent = rupiah(revenue);
}

function renderProductTable() {
    const tbody = document.getElementById("productTable");
    const products = getProducts();

    tbody.innerHTML = products.map(p => `
        <tr>
            <td>${p.id}</td>
            <td><img src="${p.image}" onerror="this.src='images/products/default.svg'" class="table-thumb"></td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${rupiah(p.price)}</td>
            <td>${p.stock}</td>
            <td>
                <button class="btn-icon danger" data-id="${p.id}" data-action="delete-product"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `).join("");

    tbody.querySelectorAll('[data-action="delete-product"]').forEach(btn => {
        btn.addEventListener("click", () => {
            if (!confirm("Hapus produk ini?")) return;
            const products = getProducts().filter(p => p.id !== Number(btn.dataset.id));
            saveProducts(products);
            renderProductTable();
            renderStats();
            showToast("Produk dihapus");
        });
    });
}

function renderOrderTable() {
    const tbody = document.getElementById("orderTable");
    const orders = getOrders();

    tbody.innerHTML = orders.slice().reverse().map(o => `
        <tr>
            <td>${o.invoice}</td>
            <td>${o.customer}</td>
            <td>${rupiah(o.total)}</td>
            <td>${o.payment}</td>
            <td><span class="badge">${o.status}</span></td>
            <td><a href="admin-orders.html" class="btn-icon"><i class="fa-solid fa-eye"></i></a></td>
        </tr>
    `).join("");
}
