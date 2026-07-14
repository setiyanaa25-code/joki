/* ==========================================================
   ADMIN-ORDERS.JS
   Kelola pesanan: statistik, filter status, ubah status,
   dan detail pesanan.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("orderData")) return;
    guardAdmin();

    renderOrderStats();
    renderOrderData();

    document.getElementById("searchOrder").addEventListener("input", renderOrderData);
    document.getElementById("statusFilter").addEventListener("change", renderOrderData);

    document.getElementById("closeOrderModal").addEventListener("click", () => {
        document.getElementById("orderModal").classList.remove("open");
    });

    document.getElementById("logoutAdmin")?.addEventListener("click", (e) => {
        e.preventDefault();
        logoutUser();
        window.location.href = "login.html";
    });
});

function renderOrderStats() {
    const orders = getOrders();
    document.getElementById("waitingOrder").textContent = orders.filter(o => o.status === "Diproses").length;
    document.getElementById("processOrder").textContent = orders.filter(o => o.status === "Dikemas").length;
    document.getElementById("shippingOrder").textContent = orders.filter(o => o.status === "Dikirim").length;
    document.getElementById("finishOrder").textContent = orders.filter(o => o.status === "Selesai").length;
}

function renderOrderData() {
    const tbody = document.getElementById("orderData");
    const keyword = document.getElementById("searchOrder").value.trim().toLowerCase();
    const statusFilter = document.getElementById("statusFilter").value;

    let orders = getOrders();
    if (keyword) {
        orders = orders.filter(o =>
            o.invoice.toLowerCase().includes(keyword) ||
            o.customer.toLowerCase().includes(keyword)
        );
    }
    if (statusFilter !== "all") {
        orders = orders.filter(o => o.status === statusFilter);
    }

    tbody.innerHTML = orders.slice().reverse().map((o, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td>${o.invoice}</td>
            <td>${o.customer}</td>
            <td>${o.items.map(i => i.name).join(", ")}</td>
            <td>${rupiah(o.total)}</td>
            <td>${o.payment}</td>
            <td><span class="badge">${o.status}</span></td>
            <td><button class="btn-icon" data-invoice="${o.invoice}"><i class="fa-solid fa-eye"></i></button></td>
        </tr>
    `).join("");

    tbody.querySelectorAll("button[data-invoice]").forEach(btn => {
        btn.addEventListener("click", () => openOrderDetail(btn.dataset.invoice));
    });
}

function openOrderDetail(invoice) {
    const order = getOrders().find(o => o.invoice === invoice);
    if (!order) return;

    const detailEl = document.getElementById("orderDetail");
    const steps = ["Diproses", "Dikemas", "Dikirim", "Selesai"];

    detailEl.innerHTML = `
        <p><strong>Invoice:</strong> ${order.invoice}</p>
        <p><strong>Customer:</strong> ${order.customer} (${order.email})</p>
        <p><strong>Alamat:</strong> ${order.address}</p>
        <p><strong>Tanggal:</strong> ${order.date}</p>
        <p><strong>Pembayaran:</strong> ${order.payment}</p>
        <hr>
        <p><strong>Produk:</strong></p>
        <ul>${order.items.map(i => `<li>${i.name} x${i.qty} - ${rupiah(i.price * i.qty)}</li>`).join("")}</ul>
        <hr>
        <p><strong>Total:</strong> ${rupiah(order.total)}</p>
        <div class="form-group">
            <label>Update Status</label>
            <select id="statusUpdate">
                ${steps.map(s => `<option value="${s}" ${s === order.status ? "selected" : ""}>${s}</option>`).join("")}
            </select>
        </div>
        <button class="btn-primary" id="saveStatusBtn">Simpan Status</button>
    `;

    document.getElementById("saveStatusBtn").addEventListener("click", () => {
        const newStatus = document.getElementById("statusUpdate").value;
        const orders = getOrders();
        const idx = orders.findIndex(o => o.invoice === invoice);
        if (idx !== -1) {
            orders[idx].status = newStatus;
            saveOrders(orders);
            showToast("Status pesanan berhasil diperbarui");
            renderOrderStats();
            renderOrderData();
            document.getElementById("orderModal").classList.remove("open");
        }
    });

    document.getElementById("orderModal").classList.add("open");
}
