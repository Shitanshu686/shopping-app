(function () {
    const identityEl = document.getElementById("sellerIdentity");
    const statusEl = document.getElementById("sellerAccessStatus");
    const logoutBtn = document.getElementById("sellerLogoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "Login.html";
        });
    }

    let user = null;
    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch (_) {
        user = null;
    }

    if (!user || !localStorage.getItem("token")) {
        window.location.href = "Login.html";
        return;
    }

    if (identityEl) {
        const escapeHtml = (v) => String(v ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
        const role = String(user.role || "UNKNOWN").toUpperCase();
        const roleClass = role === "SELLER" ? "role-badge-seller" : "user-role " + role.toLowerCase();
        identityEl.innerHTML = `${escapeHtml(user.name || "Seller")} (${escapeHtml(user.email || "")}) — Role: <span class="${escapeHtml(roleClass)}">${escapeHtml(role)}</span>`;
    }

    if (statusEl) {
        statusEl.textContent = user.role === "SELLER" ? "Seller Ready (Read-Only)" : "Restricted View";
    }
})();
