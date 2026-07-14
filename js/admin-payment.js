/* ==========================================================
   ADMIN-PAYMENT.JS
   Verifikasi pembayaran QRIS / Debit yang berstatus Diproses.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("paymentList");
    if (!container) return;
    guardAdmin();

    document.getElementById("logoutAdmin")?.addEventListener("click", (e) => {
        e.preventDefault();
        logoutUser();
        window.location.href = "login.html";
    });

    renderPayments();
});

function renderPayments() {
    const container = document.getElementById("paymentList");
    const pending = getOrders().filter(o => o.status === "Diproses");

    if (pending.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-circle-check"></i>
                <h2>Tidak Ada Pembayaran Menunggu</h2>
                <p>Semua pembayaran sudah diverifikasi.</p>
            </div>`;
        return;
    }

    container.innerHTML = pending.map(o => `
        <div class="payment-admin-card">
            <div>
                <h3>${o.invoice}</h3>
                <p>Customer : ${o.customer}</p>
                <p>Metode : ${o.payment}</p>
                <p>Total : ${rupiah(o.total)}</p>
                <p>Status : Menunggu Verifikasi</p>
            </div>
            <button class="btn-primary" data-action="accept" data-invoice="${o.invoice}">Terima</button>
            <button class="btn-danger" data-action="reject" data-invoice="${o.invoice}">Tolak</button>
        </div>
    `).join("");

    container.querySelectorAll('[data-action="accept"]').forEach(btn => {
        btn.addEventListener("click", () => updatePaymentStatus(btn.dataset.invoice, "Dikemas"));
    });
    container.querySelectorAll('[data-action="reject"]').forEach(btn => {
        btn.addEventListener("click", () => updatePaymentStatus(btn.dataset.invoice, "Dibatalkan"));
    });
}

function updatePaymentStatus(invoice, status) {
    const orders = getOrders();
    const idx = orders.findIndex(o => o.invoice === invoice);
    if (idx === -1) return;
    orders[idx].status = status;
    saveOrders(orders);
    showToast(status === "Dikemas" ? "Pembayaran diterima" : "Pembayaran ditolak");
    renderPayments();
}
