const loginForm = document.getElementById("loginForm");
const errorMessage = document.getElementById("errorMessage");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const full_name = document.getElementById("full_name").value.trim();
    const password = document.getElementById("password").value;

    errorMessage.textContent = "";

    try {
        const response = await fetch("http://127.0.0.1:8000/users/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ full_name, password })
        });

        const data = await response.json();

        if (!response.ok) {
            errorMessage.textContent =
                typeof data.detail === "string" ? data.detail : "Login failed.";
            return;
        }

        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("role", data.role);

        alert("Saved role: " + data.role);

        window.location.href =
            data.role === "admin" ? "dashboard.html" : "equipment.html";

    } catch (error) {
        console.error("Connection error:", error);
        errorMessage.textContent = "Unable to connect to the server.";
    }
});
