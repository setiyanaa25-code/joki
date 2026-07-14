/* ==========================================================
   PROFILE.JS
   Menampilkan & mengubah data profil, statistik, dan logout.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("profileForm")) return;
    if (!requireLogin()) return;

    const user = getCurrentUser();
    loadProfile(user);
    loadStats();

    document.getElementById("profileForm").addEventListener("submit", (e) => {
        e.preventDefault();

        const updated = {
            ...getCurrentUser(),
            name: document.getElementById("name").value.trim() || user.name,
            email: document.getElementById("email").value.trim() || user.email,
            phone: document.getElementById("phone").value.trim() || user.phone,
            address: document.getElementById("address").value.trim() || user.address
        };

        // update di daftar users juga
        const users = getUsers();
        const idx = users.findIndex(u => u.email === user.email);
        if (idx !== -1) users[idx] = updated;
        saveUsers(users);
        setCurrentUser(updated);

        loadProfile(updated);
        showToast("Profil berhasil diperbarui");
    });

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            logoutUser();
            showToast("Berhasil logout");
            setTimeout(() => (window.location.href = "index.html"), 800);
        });
    }
});

function loadProfile(user) {
    document.getElementById("displayName").textContent = user.name;
    document.getElementById("displayEmail").textContent = user.email;
    document.getElementById("name").value = user.name || "";
    document.getElementById("email").value = user.email || "";
    document.getElementById("phone").value = user.phone || "";
    document.getElementById("address").value = user.address === "-" ? "" : (user.address || "");
}

function loadStats() {
    const orders = getOrders().filter(o => o.email === getCurrentUser().email);
    const totalOrderEl = document.getElementById("totalOrder");
    const totalWishlistEl = document.getElementById("totalWishlist");
    const totalCartEl = document.getElementById("totalCart");

    if (totalOrderEl) totalOrderEl.textContent = orders.length;
    if (totalWishlistEl) totalWishlistEl.textContent = getWishlist().length;
    if (totalCartEl) totalCartEl.textContent = getCart().reduce((t, i) => t + i.qty, 0);
}
