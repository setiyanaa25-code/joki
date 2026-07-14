/* ==========================================================
   DARKMODE.JS
   Toggle dark mode & simpan preferensi di localStorage.
   ========================================================== */

(function () {
    if (localStorage.getItem("dark") === "true") {
        document.documentElement.classList.add("dark");
        document.body.classList.add("dark");
    }
})();

document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("darkModeBtn");
    if (!btn) return;

    btn.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        const isDark = document.body.classList.contains("dark");
        localStorage.setItem("dark", isDark);
        btn.textContent = isDark ? "☀️" : "🌙";
    });

    if (document.body.classList.contains("dark")) {
        btn.textContent = "☀️";
    }
});
