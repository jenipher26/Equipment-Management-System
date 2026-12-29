
// ======================================
// PROFILE CONFIGURATION
// ======================================

const API_BASE_URL = "http://127.0.0.1:8000";

const PROFILE_URL = `${API_BASE_URL}/users/me`;
const PASSWORD_URL = `${API_BASE_URL}/users/me/password`;


// ======================================
// HTML ELEMENTS
// ======================================

const form = document.getElementById("profile-form");

const passwordToggle = document.getElementById("password-toggle");

const passwordFields = document.getElementById("password-fields");

const formMessage = document.getElementById("form-message");

const avatarUpload = document.getElementById("avatar-upload");

const avatarPreview = document.getElementById("avatar-preview");

const cancelButton = document.getElementById("cancel-button");

const closeButton = document.querySelector(".close-button");

const saveButton = document.querySelector(".button-primary");


// ======================================
// AUTHENTICATION
// ======================================

function getToken() {
    return localStorage.getItem("access_token");
}


function handleUnauthorized() {

    localStorage.removeItem("access_token");

    alert("Your session has expired. Please log in again.");

    window.location.href = "login.html";
}


// ======================================
// DISPLAY MESSAGE
// ======================================

function showMessage(message, success = false) {

    if (typeof message === "object" && message !== null) {

        message =
            typeof message.detail === "string"
                ? message.detail
                : typeof message.message === "string"
                    ? message.message
                    : "An unexpected error occurred.";
    }

    formMessage.textContent = String(message || "");

    formMessage.style.color = success ? "green" : "red";
}


// ======================================
// READ API RESPONSE
// ======================================

async function getResponseData(response) {

    const text = await response.text();

    if (!text) return {};

    try {
        return JSON.parse(text);
    } catch {
        return { detail: text };
    }
}


// ======================================
// LOAD USER PROFILE
// ======================================

async function loadUserProfile() {

    const token = getToken();

    if (!token) {
        handleUnauthorized();
        return;
    }

    try {

        const response = await fetch(PROFILE_URL, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }

        });

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        const user = await getResponseData(response);

        if (!response.ok) {
            throw new Error(
                typeof user.detail === "string"
                    ? user.detail
                    : "Unable to load profile."
            );
        }

        const profile = user.user || user;

        // FIRST NAME

        document.getElementById("firstName").value =
            profile.first_name || profile.firstName || "";

        // SURNAME

        document.getElementById("surname").value =
            profile.surname || profile.last_name || "";

        // EMAIL

        document.getElementById("email").value =
            profile.email || "";

        // DEPARTMENT

        let department = profile.department;

        if (typeof department === "object" && department !== null) {
            department =
                department.name ||
                department.department_name ||
                department.title ||
                "";
        }

        if (typeof department !== "string") {
            department = "";
        }

        document.getElementById("department").value = department;

        // Clear unnecessary messages

        showMessage("");

    }

    catch (error) {

        console.error("Profile loading error:", error);

        showMessage(error.message);

    }

}


// ======================================
// SHOW / HIDE PASSWORD FIELDS
// ======================================

passwordToggle.addEventListener("click", () => {

    passwordFields.classList.toggle("hidden");

    const visible = !passwordFields.classList.contains("hidden");

    passwordToggle.setAttribute(
        "aria-expanded",
        String(visible)
    );

});


// ======================================
// UPDATE PROFILE INFORMATION
// ======================================

async function updateProfile() {

    const token = getToken();

    const profileData = {

        first_name: document.getElementById("firstName").value.trim(),

        surname: document.getElementById("surname").value.trim(),

        email: document.getElementById("email").value.trim(),

        department: document.getElementById("department").value

    };

    const response = await fetch(PROFILE_URL, {

        method: "PUT",

        headers: {

            "Authorization": `Bearer ${token}`,

            "Content-Type": "application/json"

        },

        body: JSON.stringify(profileData)

    });

    if (response.status === 401) {
        handleUnauthorized();
        throw new Error("Session expired.");
    }

    const result = await getResponseData(response);

    if (!response.ok) {

        throw new Error(
            typeof result.detail === "string"
                ? result.detail
                : "Failed to update profile."
        );

    }

    return result;

}


// ======================================
// CHANGE PASSWORD
// ======================================

async function changePassword() {

    const token = getToken();

    const currentPassword =
        form.elements.currentPassword.value;

    const newPassword =
        form.elements.newPassword.value;

    const confirmPassword =
        form.elements.confirmPassword.value;


    if (!currentPassword || !newPassword || !confirmPassword) {

        throw new Error("Please fill in all password fields.");

    }


    if (newPassword !== confirmPassword) {

        throw new Error("New passwords do not match.");

    }


    if (newPassword.length < 8) {

        throw new Error("Password must contain at least 8 characters.");

    }


    if (newPassword === currentPassword) {

        throw new Error(
            "New password must be different from current password."
        );

    }


    const response = await fetch(PASSWORD_URL, {

        method: "PUT",

        headers: {

            "Content-Type": "application/json",

            "Authorization": `Bearer ${token}`

        },

        body: JSON.stringify({

            current_password: currentPassword,

            new_password: newPassword,

            confirm_password: confirmPassword

        })

    });


    if (response.status === 401) {
        handleUnauthorized();
        throw new Error("Session expired.");
    }


    const result = await getResponseData(response);


    if (!response.ok) {

        throw new Error(
            typeof result.detail === "string"
                ? result.detail
                : "Password update failed."
        );

    }


    // CLEAR PASSWORD FIELDS

    form.elements.currentPassword.value = "";

    form.elements.newPassword.value = "";

    form.elements.confirmPassword.value = "";


    // HIDE PASSWORD SECTION

    passwordFields.classList.add("hidden");

    passwordToggle.setAttribute("aria-expanded", "false");

}


// ======================================
// SAVE PROFILE AND PASSWORD
// ======================================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    showMessage("");

    if (!getToken()) {
        handleUnauthorized();
        return;
    }


    // CHECK PROFILE FIELDS

    if (!form.reportValidity()) {
        return;
    }


    const currentPassword =
        form.elements.currentPassword.value;

    const newPassword =
        form.elements.newPassword.value;

    const confirmPassword =
        form.elements.confirmPassword.value;


    const passwordRequested =
        currentPassword || newPassword || confirmPassword;


    saveButton.disabled = true;

    saveButton.textContent = "Saving...";


    try {

        // UPDATE PROFILE

        await updateProfile();


        // UPDATE PASSWORD ONLY WHEN ENTERED

        if (passwordRequested) {

            await changePassword();

            showMessage(
                "Profile and password updated successfully!",
                true
            );

        } else {

            showMessage(
                "Profile information updated successfully!",
                true
            );

        }

    }

    catch (error) {

        console.error("Save error:", error);

        showMessage(error.message);

    }

    finally {

        saveButton.disabled = false;

        saveButton.textContent = "Save changes";

    }

});


// ======================================
// PROFILE PICTURE PREVIEW
// ======================================

avatarUpload.addEventListener("change", () => {

    const file = avatarUpload.files[0];

    if (!file) return;


    if (!file.type.startsWith("image/")) {

        alert("Please select a valid image file.");

        avatarUpload.value = "";

        return;

    }


    const reader = new FileReader();

    reader.onload = function(event) {

        avatarPreview.style.backgroundImage =
            `url("${event.target.result}")`;

        avatarPreview.classList.add("avatar-uploaded");

    };

    reader.readAsDataURL(file);

});


// ======================================
// RESET FORM
// ======================================

function resetForm() {

    form.reset();

    showMessage("");

    avatarUpload.value = "";

    avatarPreview.style.backgroundImage = "";

    avatarPreview.classList.remove("avatar-uploaded");

    passwordFields.classList.add("hidden");

    passwordToggle.setAttribute("aria-expanded", "false");

    loadUserProfile();

}


// ======================================
// CANCEL BUTTON
// ======================================

cancelButton.addEventListener("click", resetForm);


// ======================================
// CLOSE BUTTON
// ======================================

closeButton.addEventListener("click", resetForm);


// ======================================
// LOAD PROFILE WHEN PAGE OPENS
// ======================================

loadUserProfile();



