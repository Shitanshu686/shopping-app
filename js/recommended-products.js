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

document.addEventListener("DOMContentLoaded", () => {
    fetch("http://localhost:8080/products?page=0&size=4")
        .then(res => res.json())
        .then(data => {
            const items = data?.data?.content || data?.content || [];
            const container = document.getElementById("recommendedProductsContainer");
            if (container && items.length) {
                container.innerHTML = items.map(p => `
                    <div style="background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:15px; text-align:center; box-shadow:0 2px 8px rgba(0,0,0,0.04);">
                        <img src="${resolveLocalShopEaseImage(p.image, p.name)}" style="height:140px; width:100%; object-fit:contain;" onerror="this.src='images/logo.png'">
                        <h4 style="margin:10px 0 5px; color:#1e293b; font-size:15px;">${p.name}</h4>
                        <p style="font-weight:bold; color:#0f172a; margin-bottom:10px;">₹${Number(p.price).toLocaleString("en-IN")}</p>
                        <button onclick="typeof addToCart === 'function' ? addToCart(${p.id}) : null" style="background:#0f172a; color:#fff; border:none; padding:8px 12px; border-radius:6px; cursor:pointer; width:100%;">🛒 Add to Cart</button>
                    </div>
                `).join("");
            }
        })
        .catch(err => console.error("Recommended fetch error:", err));
});
