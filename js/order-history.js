/* ==========================================================
   ORDER-HISTORY.JS
   Menampilkan riwayat pesanan milik user yang sedang login.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("orderHistory");
    if (!container) return;
    if (!requireLogin()) return;

    const user = getCurrentUser();
    const emptyOrder = document.getElementById("emptyOrder");
    const orders = getOrders().filter(o => o.email === user.email).reverse();

    if (orders.length === 0) {
        container.innerHTML = "";
        if (emptyOrder) emptyOrder.style.display = "flex";
        return;
    }
    if (emptyOrder) emptyOrder.style.display = "none";

    const statusClass = {
        "Diproses": "status-process",
        "Dikemas": "status-packed",
        "Dikirim": "status-shipped",
        "Selesai": "status-done"
    };

    container.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-card-header">
                <div>
                    <h3>${order.invoice}</h3>
                    <p>${order.date}</p>
                </div>
                <span class="order-status ${statusClass[order.status] || ""}">${order.status}</span>
            </div>
            <div class="order-card-items">
                ${order.items.map(item => `<p>${item.name} <span>x${item.qty}</span></p>`).join("")}
            </div>
            <div class="order-card-footer">
                <strong>${rupiah(order.total)}</strong>
                <button class="btn-secondary" data-invoice="${order.invoice}">Lihat Invoice</button>
            </div>
        </div>
    `).join("");

    container.querySelectorAll("button[data-invoice]").forEach(btn => {
        btn.addEventListener("click", () => {
            localStorage.setItem("viewInvoice", btn.dataset.invoice);
            window.location.href = "invoice.html?invoice=" + encodeURIComponent(btn.dataset.invoice);
        });
    });
});
