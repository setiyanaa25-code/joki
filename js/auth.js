/* ==========================================================
   AUTH.JS
   Menangani Login & Register menggunakan localStorage.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ---------- TOGGLE SHOW PASSWORD ----------
    document.querySelectorAll(".toggle-password, #showPassword").forEach(icon => {
        icon.addEventListener("click", function () {
            const targetId = this.dataset.target || "password";
            const input = document.getElementById(targetId);
            if (!input) return;
            const isHidden = input.type === "password";
            input.type = isHidden ? "text" : "password";
            this.classList.toggle("fa-eye");
            this.classList.toggle("fa-eye-slash");
        });
    });

    // ---------- LOGIN ----------
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value;

            const users = getUsers();
            const user = users.find(u => u.email.toLowerCase() === email && u.password === password);

            if (!user) {
                showToast("Email atau password salah");
                return;
            }
            if (user.status === "inactive") {
                showToast("Akun kamu dinonaktifkan. Hubungi admin.");
                return;
            }

            setCurrentUser(user);
            showToast(`Selamat datang, ${user.name}!`);

            setTimeout(() => {
                window.location.href = user.role === "admin" ? "admin.html" : "index.html";
            }, 1000);
        });
    }

    // ---------- REGISTER ----------
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const phone = document.getElementById("phone").value.trim();
            const password = document.getElementById("password").value;
            const confirmPassword = document.getElementById("confirmPassword").value;
            const terms = document.getElementById("terms").checked;

            if (password.length < 6) {
                showToast("Password minimal 6 karakter");
                return;
            }
            if (password !== confirmPassword) {
                showToast("Konfirmasi password tidak sesuai");
                return;
            }
            if (!terms) {
                showToast("Kamu harus menyetujui Syarat & Ketentuan");
                return;
            }

            const users = getUsers();
            if (users.some(u => u.email.toLowerCase() === email)) {
                showToast("Email sudah terdaftar, silakan login");
                return;
            }

            const newUser = {
                name,
                email,
                phone,
                password,
                role: "user",
                address: "-",
                status: "active",
                joinDate: new Date().toLocaleDateString("id-ID")
            };

            users.push(newUser);
            saveUsers(users);
            setCurrentUser(newUser);

            showToast("Registrasi berhasil! Mengalihkan...");
            setTimeout(() => (window.location.href = "index.html"), 1000);
        });
    }
});
