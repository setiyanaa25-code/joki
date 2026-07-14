/* ==========================================================
   INVOICE.JS
   Menampilkan detail invoice dari pesanan yang dipilih
   (via ?invoice=) atau pesanan terakhir.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const invoiceNumberEl = document.getElementById("invoiceNumber");
    if (!invoiceNumberEl) return;

    const orders = getOrders();
    const invoiceParam = getQueryParam("invoice");
    const order = invoiceParam
        ? orders.find(o => o.invoice === invoiceParam)
        : orders[orders.length - 1];

    if (!order) {
        document.querySelector(".invoice-container").innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-file-circle-xmark"></i>
                <h2>Invoice Tidak Ditemukan</h2>
                <p>Belum ada pesanan yang bisa ditampilkan.</p>
                <a href="products.html"><button class="btn-primary">Mulai Belanja</button></a>
            </div>`;
        return;
    }

    invoiceNumberEl.textContent = order.invoice;
    document.getElementById("customerName").textContent = order.customer;
    document.getElementById("customerEmail").textContent = order.email;
    document.getElementById("customerPhone").textContent = order.phone;
    document.getElementById("customerAddress").textContent = order.address;
    document.getElementById("orderDate").textContent = order.date;
    document.getElementById("paymentMethod").textContent = order.payment;

    const itemsBody = document.getElementById("invoiceItems");
    itemsBody.innerHTML = order.items.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${rupiah(item.price)}</td>
            <td>${item.qty}</td>
            <td>${rupiah(item.price * item.qty)}</td>
        </tr>
    `).join("");

    document.getElementById("invoiceSubtotal").textContent = rupiah(order.subtotal);
    document.getElementById("invoiceShipping").textContent = rupiah(order.shipping);
    document.getElementById("invoiceTotal").textContent = rupiah(order.total);

    // ---------- TRACKING ----------
    const steps = ["Diproses", "Dikemas", "Dikirim", "Selesai"];
    const currentIndex = steps.indexOf(order.status);
    document.querySelectorAll(".tracking > div").forEach((el, idx) => {
        el.classList.toggle("active", idx <= currentIndex);
    });

    const statusEl = document.querySelector(".invoice-status");
    if (statusEl) statusEl.textContent = order.status;
});
