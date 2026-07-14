/* ==========================================================
   ADMIN-USERS.JS
   Kelola pengguna: statistik, filter role/status, detail,
   aktif/nonaktifkan user.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("userData")) return;
    guardAdmin();

    renderUserStats();
    renderUserData();

    document.getElementById("searchUser").addEventListener("input", renderUserData);
    document.getElementById("roleFilter").addEventListener("change", renderUserData);
    document.getElementById("statusFilter").addEventListener("change", renderUserData);

    document.getElementById("closeUserModal").addEventListener("click", () => {
        document.getElementById("userModal").classList.remove("open");
    });

    document.getElementById("logoutAdmin")?.addEventListener("click", (e) => {
        e.preventDefault();
        logoutUser();
        window.location.href = "login.html";
    });
});

function renderUserStats() {
    const users = getUsers();
    document.getElementById("totalUsers").textContent = users.length;
    document.getElementById("activeUsers").textContent = users.filter(u => u.status === "active").length;
    document.getElementById("adminUsers").textContent = users.filter(u => u.role === "admin").length;
    document.getElementById("blockedUsers").textContent = users.filter(u => u.status === "inactive").length;
}

function renderUserData() {
    const tbody = document.getElementById("userData");
    const keyword = document.getElementById("searchUser").value.trim().toLowerCase();
    const roleFilter = document.getElementById("roleFilter").value;
    const statusFilter = document.getElementById("statusFilter").value;

    let users = getUsers();
    if (keyword) {
        users = users.filter(u =>
            u.name.toLowerCase().includes(keyword) || u.email.toLowerCase().includes(keyword)
        );
    }
    if (roleFilter !== "all") users = users.filter(u => u.role === roleFilter);
    if (statusFilter !== "all") users = users.filter(u => u.status === statusFilter);

    tbody.innerHTML = users.map((u, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${u.phone || "-"}</td>
            <td><span class="badge">${u.role === "admin" ? "Admin" : "User"}</span></td>
            <td><span class="badge ${u.status === "active" ? "badge-active" : "badge-inactive"}">${u.status === "active" ? "Aktif" : "Nonaktif"}</span></td>
            <td>${u.joinDate || "-"}</td>
            <td>
                <button class="btn-icon" data-action="detail" data-email="${u.email}"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon" data-action="toggle" data-email="${u.email}"><i class="fa-solid fa-power-off"></i></button>
            </td>
        </tr>
    `).join("");

    tbody.querySelectorAll('[data-action="detail"]').forEach(btn => {
        btn.addEventListener("click", () => openUserDetail(btn.dataset.email));
    });
    tbody.querySelectorAll('[data-action="toggle"]').forEach(btn => {
        btn.addEventListener("click", () => toggleUserStatus(btn.dataset.email));
    });
}

function openUserDetail(email) {
    const user = getUsers().find(u => u.email === email);
    if (!user) return;

    document.getElementById("userDetail").innerHTML = `
        <p><strong>Nama:</strong> ${user.name}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>No HP:</strong> ${user.phone || "-"}</p>
        <p><strong>Alamat:</strong> ${user.address || "-"}</p>
        <p><strong>Role:</strong> ${user.role}</p>
        <p><strong>Status:</strong> ${user.status}</p>
        <p><strong>Tanggal Daftar:</strong> ${user.joinDate || "-"}</p>
    `;
    document.getElementById("userModal").classList.add("open");
}

function toggleUserStatus(email) {
    const users = getUsers();
    const idx = users.findIndex(u => u.email === email);
    if (idx === -1) return;
    if (users[idx].role === "admin") {
        showToast("Status admin tidak bisa diubah");
        return;
    }
    users[idx].status = users[idx].status === "active" ? "inactive" : "active";
    saveUsers(users);
    renderUserStats();
    renderUserData();
    showToast("Status user diperbarui");
}
