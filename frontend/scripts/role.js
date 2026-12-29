if (localStorage.getItem("role") !== "admin") {
    const style = document.createElement("style");
    style.textContent = ".admin-only { display: none !important; }";
    document.head.appendChild(style);
}