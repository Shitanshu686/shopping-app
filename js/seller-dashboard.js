(function () {
    const API_BASE = window.API_BASE_URL || "http://localhost:8080";
    const SELLER_PRODUCTS_URL = `${API_BASE}/api/seller/products`;

    const identityEl = document.getElementById("sellerIdentity");
    const statusEl = document.getElementById("sellerAccessStatus");
    const productCountEl = document.getElementById("sellerProductCount");
    const logoutBtn = document.getElementById("sellerLogoutBtn");
    const formEl = document.getElementById("sellerProductForm");
    const feedbackEl = document.getElementById("sellerFeedback");
    const tbodyEl = document.getElementById("sellerProductsBody");

    const token = localStorage.getItem("token");
    let user = null;
    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch (_) {
        user = null;
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "Login.html";
        });
    }

    if (!user || !token) {
        window.location.href = "Login.html";
        return;
    }

    const escapeHtml = (v) => String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const role = String(user.role || "UNKNOWN").toUpperCase();
    const canManage = role === "SELLER" || role === "ADMIN";

    if (identityEl) {
        const roleClass = role === "SELLER" ? "role-badge-seller" : "user-role " + role.toLowerCase();
        identityEl.innerHTML = `${escapeHtml(user.name || "Seller")} (${escapeHtml(user.email || "")}) — Role: <span class="${escapeHtml(roleClass)}">${escapeHtml(role)}</span>`;
    }

    if (statusEl) {
        statusEl.textContent = canManage ? "Seller Active" : "Restricted View";
    }

    function setFeedback(msg, isError = false) {
        if (!feedbackEl) return;
        feedbackEl.textContent = msg;
        feedbackEl.style.color = isError ? "#b91c1c" : "#15803d";
    }

    async function apiFetch(url, options = {}) {
        const res = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
                ...(options.headers || {})
            }
        });
        if (res.status === 401 || res.status === 403) {
            if (statusEl) statusEl.textContent = "Auth Rejected (401/403)";
            throw new Error("Seller token rejected or missing SELLER/ADMIN role.");
        }
        return res;
    }

    function renderProducts(products) {
        if (productCountEl) {
            productCountEl.textContent = String(products.length);
        }
        if (!tbodyEl) return;

        if (!products.length) {
            tbodyEl.innerHTML = '<tr><td colspan="6">No products assigned to your seller account yet.</td></tr>';
            return;
        }

        tbodyEl.innerHTML = products.map((p) => `
            <tr>
                <td>${escapeHtml(p.id)}</td>
                <td>${escapeHtml(p.name)}</td>
                <td>${escapeHtml(p.category || "-")}</td>
                <td>₹${escapeHtml(p.price ?? 0)}</td>
                <td>${escapeHtml(p.stock ?? 0)}</td>
                <td>
                    <button type="button" data-delete-id="${escapeHtml(p.id)}" class="seller-delete-btn">Delete</button>
                </td>
            </tr>
        `).join("");
    }

    async function loadProducts() {
        try {
            const res = await apiFetch(SELLER_PRODUCTS_URL);
            if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
            const data = await res.json();
            renderProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            if (tbodyEl) {
                tbodyEl.innerHTML = `<tr><td colspan="6">${escapeHtml(err.message)}</td></tr>`;
            }
            setFeedback(err.message, true);
        }
    }

    if (formEl) {
        formEl.addEventListener("submit", async function (e) {
            e.preventDefault();
            if (!canManage) {
                setFeedback("Only SELLER or ADMIN can add products.", true);
                return;
            }

            const payload = {
                name: document.getElementById("prodName")?.value.trim(),
                brand: document.getElementById("prodBrand")?.value.trim() || null,
                category: document.getElementById("prodCategory")?.value.trim() || null,
                price: Number(document.getElementById("prodPrice")?.value),
                stock: Number(document.getElementById("prodStock")?.value || 0),
                image: document.getElementById("prodImage")?.value.trim() || null,
                description: document.getElementById("prodDescription")?.value.trim() || null
            };

            try {
                const res = await apiFetch(SELLER_PRODUCTS_URL, {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                if (!res.ok) {
                    const errText = await res.text();
                    throw new Error(errText || `Create failed (${res.status})`);
                }
                formEl.reset();
                document.getElementById("prodStock").value = "10";
                setFeedback("Product added to your seller catalog.");
                await loadProducts();
            } catch (err) {
                setFeedback(err.message, true);
            }
        });
    }

    if (tbodyEl) {
        tbodyEl.addEventListener("click", async function (e) {
            const btn = e.target.closest("[data-delete-id]");
            if (!btn) return;
            const id = btn.getAttribute("data-delete-id");
            if (!id) return;

            try {
                const res = await apiFetch(`${SELLER_PRODUCTS_URL}/${encodeURIComponent(id)}`, {
                    method: "DELETE"
                });
                if (!res.ok) throw new Error(`Delete failed (${res.status})`);
                setFeedback(`Product #${id} deleted.`);
                await loadProducts();
            } catch (err) {
                setFeedback(err.message, true);
            }
        });
    }

    loadProducts();
})();
