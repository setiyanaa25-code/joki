/* ==========================================================
   ADMIN-PRODUCTS.JS
   Kelola produk: tambah, edit, hapus, cari.
   ========================================================== */

let editingProductId = null;

document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("productData")) return;
    guardAdmin();

    renderProductData();

    const modal = document.getElementById("productModal");
    const form = document.getElementById("productForm");

    document.getElementById("openAddProduct").addEventListener("click", () => {
        editingProductId = null;
        document.getElementById("modalTitle").textContent = "Tambah Produk";
        form.reset();
        modal.classList.add("open");
    });

    document.getElementById("closeProductModal").addEventListener("click", () => modal.classList.remove("open"));

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const products = getProducts();

        const data = {
            name: document.getElementById("nameProduct").value.trim(),
            category: document.getElementById("categoryProduct").value,
            price: Number(document.getElementById("priceProduct").value),
            stock: Number(document.getElementById("stockProduct").value),
            image: document.getElementById("imageProduct").value.trim() || "images/products/default.svg",
            description: document.getElementById("descriptionProduct").value.trim() || "-"
        };

        if (editingProductId) {
            const idx = products.findIndex(p => p.id === editingProductId);
            if (idx !== -1) products[idx] = { ...products[idx], ...data };
        } else {
            const newProduct = {
                id: products.length ? Math.max(...products.map(p => p.id)) + 1 : 1,
                rating: 4.5,
                sold: 0,
                ...data
            };
            products.push(newProduct);
        }

        saveProducts(products);
        modal.classList.remove("open");
        renderProductData();
        showToast("Produk berhasil disimpan");
    });

    document.getElementById("searchProduct").addEventListener("input", renderProductData);
});

function renderProductData() {
    const tbody = document.getElementById("productData");
    const keyword = (document.getElementById("searchProduct")?.value || "").trim().toLowerCase();
    const products = getProducts().filter(p => p.name.toLowerCase().includes(keyword));

    tbody.innerHTML = products.map((p, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td><img src="${p.image}" onerror="this.src='images/products/default.svg'" class="table-thumb"></td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${rupiah(p.price)}</td>
            <td>${p.stock}</td>
            <td><span class="badge ${p.stock > 0 ? "badge-active" : "badge-inactive"}">${p.stock > 0 ? "Tersedia" : "Habis"}</span></td>
            <td>
                <button class="btn-icon" data-action="edit" data-id="${p.id}"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon danger" data-action="delete" data-id="${p.id}"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `).join("");

    tbody.querySelectorAll('[data-action="edit"]').forEach(btn => {
        btn.addEventListener("click", () => openEditModal(Number(btn.dataset.id)));
    });
    tbody.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.addEventListener("click", () => {
            if (!confirm("Hapus produk ini?")) return;
            saveProducts(getProducts().filter(p => p.id !== Number(btn.dataset.id)));
            renderProductData();
            showToast("Produk dihapus");
        });
    });
}

function openEditModal(id) {
    const product = getProducts().find(p => p.id === id);
    if (!product) return;

    editingProductId = id;
    document.getElementById("modalTitle").textContent = "Edit Produk";
    document.getElementById("nameProduct").value = product.name;
    document.getElementById("categoryProduct").value = product.category;
    document.getElementById("priceProduct").value = product.price;
    document.getElementById("stockProduct").value = product.stock;
    document.getElementById("imageProduct").value = product.image;
    document.getElementById("descriptionProduct").value = product.description;

    document.getElementById("productModal").classList.add("open");
}
