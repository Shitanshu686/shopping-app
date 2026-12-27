(function () {
    function syncTopbarOffset() {
        const header = document.querySelector(".seller-topbar");
        if (!header) return;
        const h = Math.ceil(header.getBoundingClientRect().height);
        document.documentElement.style.setProperty("--seller-topbar-h", `${h}px`);
    }
    window.addEventListener("DOMContentLoaded", syncTopbarOffset);
    window.addEventListener("load", syncTopbarOffset);
    window.addEventListener("resize", syncTopbarOffset);
})();
