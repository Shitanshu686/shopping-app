function resolveLocalShopEaseImage(rawImg, productName) {
  const n = String(productName || "").trim().toLowerCase();
  const r = String(rawImg || "").trim();
  const rLower = r.toLowerCase();
  const overrides = {
    "apple ipad air m3": "images/ipad-air.jpg",
    "ipad-air.jpg": "images/ipad-air.jpg",
    "stainless steel kadai": "images/stainless kadhai.jpg",
    "/uploads/products/1c295fcc-67f5-47b2-801d-f5a7e5be60d3.jpg": "images/stainless kadhai.jpg",
    "modern comfort sofa": "images/comfort sofa.jpg",
    "/uploads/products/70fd1fbb-091b-4c64-a7b2-9e4c944cf699.jpg": "images/comfort sofa.jpg"
  };
  if (overrides[n]) return overrides[n];
  if (overrides[rLower]) return overrides[rLower];
  if (!r) return "images/logo.png";
  if (r.startsWith("/uploads/")) return "http://localhost:8080" + r;
  if (!r.startsWith("images/") && !r.startsWith("http")) return "images/" + r;
  return r;
}

// ======================
// PRODUCT CARD
// ======================

function createProductCard(product) {

    const discount = Math.round(
        ((product.oldPrice - product.price) / product.oldPrice) * 100
    );

    let stockStatus = "";

    if (product.stock > 10) {

        stockStatus = `<span class="stock in-stock">🟢 In Stock</span>`;

    }
    else if (product.stock > 0) {

        stockStatus = `<span class="stock low-stock">🟠 Only ${product.stock} Left</span>`;

    }
    else {

        stockStatus = `<span class="stock out-stock">🔴 Out of Stock</span>`;

    }

    return `
<div
    class="product-card"
    data-category="${product.category}"
    data-product-id="${product.id}"
>
<button
    class="wishlist-btn"
    data-product-id="${product.id}"
    onclick="toggleWishlist(${product.id}, this)"
>
    🤍
</button>
        <div class="product-card__discount">
            ${discount}% OFF
        </div>

        <img
    class="product-card__image"
    src="${resolveLocalShopEaseImage(product.image, product.name)}"
    alt="${product.name}"
>

        <p class="product-card__brand">
    ${product.brand}
</p>

        <h3 class="product-card__title">
    ${product.name}
</h3>

        <p class="product-card__description">
    ${product.description}
</p>

        <div class="product-card__rating">
    ⭐ ${product.rating}
</div>

        <div class="product-card__price-section">

            <span class="product-card__price">
    ₹${product.price}
</span>

            <span class="product-card__old-price">
    ₹${product.oldPrice}
</span>

        </div>

        ${stockStatus}

        <button
    class="product-details-btn"
    data-product-id="${product.id}"
>
    👁 View Details
</button>

        <button
    class="add-cart-btn"
    data-id="${product.id}"
    data-name="${product.name}"
    data-price="${product.price}"
    data-image="${product.image}">

    🛒 Add to Cart

</button>

    </div>

    `;
}
// ======================
// RENDER PRODUCTS
// ======================

function renderProducts(products) {

    const productDiv = document.getElementById("products");

    productDiv.innerHTML = "";

    products.forEach(product => {

        productDiv.innerHTML += createProductCard(product);

    });

}
// ======================
// PAGINATION
// ======================
function renderPagination(currentPage, totalPages) {
    const pagination = document.getElementById("pagination");
    if (!pagination) return;

    pagination.innerHTML = "";

    for (let i = 0; i < totalPages; i++) {
        const button = document.createElement("button");
        button.textContent = i + 1;

        // loadProducts() internally script.js ke currentSortBy/currentSortDirection ko use karega
        button.onclick = function () {

            if (filtersAreActive) {

                applyFilters(i);

            }
            else {

                loadProducts(i);

            }

        };

        if (i === currentPage) {
            button.classList.add("active");
        }

        pagination.appendChild(button);
    }
}