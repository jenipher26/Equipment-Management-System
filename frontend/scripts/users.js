
document.addEventListener("DOMContentLoaded", () => {

    // FASTAPI BACKEND
    const API_URL = "http://127.0.0.1:8000/users/";

    // HTML ELEMENTS
    const addButton = document.getElementById("addUserBtn");
    const cancelButton = document.getElementById("cancelUserBtn");
    const formCard = document.getElementById("userFormCard");
    const form = document.getElementById("userForm");
    const table = document.getElementById("usersTable");

    const nameInput = document.getElementById("userName");
    const emailInput = document.getElementById("userEmail");
    const passwordInput = document.getElementById("userPassword");
    const roleInput = document.getElementById("userRole");

    // CHECK REQUIRED HTML ELEMENTS
    if (
        !addButton || !cancelButton || !formCard ||
        !form || !table || !nameInput ||
        !emailInput || !passwordInput || !roleInput
    ) {
        console.error("Some Users Management HTML elements are missing.");
        return;
    }

    // AUTHENTICATION HEADERS
    function getHeaders() {
        const token = localStorage.getItem("access_token");

        return {
            "Content-Type": "application/json",
            ...(token ? {
                "Authorization": `Bearer ${token}`
            } : {})
        };
    }

    // HANDLE API RESPONSES
    async function handleResponse(response) {

        const contentType = response.headers.get("content-type");

        let result = {};

        if (contentType && contentType.includes("application/json")) {
            result = await response.json();
        }

        if (!response.ok) {
            throw new Error(
                result.detail ||
                `Server error: ${response.status}`
            );
        }

        return result;
    }

    // DISPLAY USERS IN TABLE
    function displayUsers(users) {

        table.innerHTML = "";

        if (!Array.isArray(users)) {
            throw new Error("Invalid users response from server.");
        }

        if (users.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-message">
                        No registered users found.
                    </td>
                </tr>
            `;
            return;
        }

        users.forEach(user => {

            const row = document.createElement("tr");

            const values = [
                user.id,
                user.full_name,
                user.email,
                user.role
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value ?? "N/A";

                row.appendChild(cell);
            });

            // ACTION COLUMN
            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.dataset.id = user.id;
            deleteButton.type = "button";

            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);

            table.appendChild(row);

        });
    }

    // LOAD USERS FROM POSTGRESQL
    async function loadUsers() {

        table.innerHTML = `
            <tr>
                <td colspan="5">Loading registered users...</td>
            </tr>
        `;

        try {

            const response = await fetch(API_URL, {
                method: "GET",
                headers: getHeaders()
            });

            const users = await handleResponse(response);

            displayUsers(users);

            console.log("Users loaded successfully:", users);

        } catch (error) {

            console.error("Error loading users:", error);

            table.innerHTML = `
                <tr>
                    <td colspan="5" class="error-message">
                        ${error.message}
                    </td>
                </tr>
            `;
        }
    }

    // OPEN ADD USER FORM
    addButton.addEventListener("click", () => {

        formCard.hidden = false;

    });

    // CANCEL ADD USER FORM
    cancelButton.addEventListener("click", () => {

        form.reset();

        formCard.hidden = true;

    });

    // ADD NEW USER
    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const userData = {
            full_name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            password: passwordInput.value,
            role: roleInput.value
        };

        if (
            !userData.full_name ||
            !userData.email ||
            !userData.password ||
            !userData.role
        ) {
            alert("Please fill in all required fields.");
            return;
        }

        if (userData.password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Saving...";
        }

        try {

            const response = await fetch(API_URL, {

                method: "POST",

                headers: getHeaders(),

                body: JSON.stringify(userData)

            });

            await handleResponse(response);

            form.reset();

            formCard.hidden = true;

            // REFRESH USERS TABLE
            await loadUsers();

        } catch (error) {

            console.error("Registration error:", error);

            alert(error.message);

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Save User";
            }

        }

    });

    // DELETE USER
    table.addEventListener("click", async (event) => {

        const button = event.target.closest(".delete-btn");

        if (!button) return;

        const userId = button.dataset.id;

        button.disabled = true;
        button.textContent = "Deleting...";

        try {

            const response = await fetch(
                `${API_URL}${encodeURIComponent(userId)}`,
                {
                    method: "DELETE",
                    headers: getHeaders()
                }
            );

            await handleResponse(response);

            // REFRESH TABLE
            await loadUsers();

        } catch (error) {

            console.error("Delete error:", error);

          

            button.disabled = false;
            button.textContent = "Delete";

        }

    });

    // LOAD USERS WHEN PAGE OPENS
    loadUsers();

});

