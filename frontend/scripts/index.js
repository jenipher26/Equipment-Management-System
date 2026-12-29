
const form = document.querySelector("form");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const fullName = document.querySelector(
        'input[type="text"]'
    ).value.trim();

    const email = document.querySelector(
        'input[type="email"]'
    ).value.trim();

    const password = document.querySelector(
        'input[type="password"]'
    ).value;

    if (!fullName || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch(
            "http://127.0.0.1:8000/users",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    full_name: fullName,
                    email: email,
                    password: password
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "Registration failed"
            );
        }

    
        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Registration error:", error);
        alert(error.message || "Unable to connect to server.");
    }
});


