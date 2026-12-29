

document.addEventListener("DOMContentLoaded", () => {

    const API_URL = "http://127.0.0.1:8000/equipment/";

    const addButton = document.getElementById("addEquipmentBtn");
    const cancelButton = document.getElementById("cancelEquipmentBtn");
    const formCard = document.getElementById("equipmentFormCard");
    const form = document.getElementById("equipmentForm");
    const table = document.getElementById("equipmentTable");
    const search = document.getElementById("searchEquipment");

    const nameInput = document.getElementById("equipmentName");
    const categoryInput = document.getElementById("equipmentCategory");
    const serialInput = document.getElementById("equipmentSerial");
    const statusInput = document.getElementById("equipmentStatus");

    let allEquipment = [];

    function getHeaders() {
        const token = localStorage.getItem("access_token");

        return {
            "Content-Type": "application/json",
            ...(token ? {
                "Authorization": `Bearer ${token}`
            } : {})
        };
    }

    async function handleResponse(response) {
        const contentType = response.headers.get("content-type");
        const result = contentType?.includes("application/json")
            ? await response.json()
            : {};

        if (!response.ok) {
            throw new Error(
                result.detail || `Server error: ${response.status}`
            );
        }

        return result;
    }

    function displayEquipment(equipment) {
        table.innerHTML = "";

        if (!equipment.length) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">No equipment found.</td>
                </tr>
            `;
            return;
        }

        equipment.forEach(item => {
            const row = document.createElement("tr");

            const values = [
                item.id,
                item.name,
                item.category,
                item.serial_number,
                item.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "N/A";
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");
            const link = document.createElement("a");

            link.href = `equipment-detail.html?id=${encodeURIComponent(item.id)}`;
           

            actionCell.appendChild(link);
            row.appendChild(actionCell);
            table.appendChild(row);
        });
    }

    async function loadEquipment() {
        table.innerHTML = `
            <tr>
                <td colspan="6">Loading equipment...</td>
            </tr>
        `;

        try {
            const response = await fetch(API_URL, {
                method: "GET",
                headers: getHeaders()
            });

            allEquipment = await handleResponse(response);

            if (!Array.isArray(allEquipment)) {
                throw new Error("Invalid equipment response.");
            }

            displayEquipment(allEquipment);

            console.log("Equipment loaded:", allEquipment);

        } catch (error) {
            console.error("Equipment loading error:", error);

            table.innerHTML = `
                <tr>
                    <td colspan="6">${error.message}</td>
                </tr>
            `;
        }
    }

    addButton.addEventListener("click", () => {
        formCard.hidden = false;
    });

    cancelButton.addEventListener("click", () => {
        form.reset();
        formCard.hidden = true;
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const equipmentData = {
            name: nameInput.value.trim(),
            category: categoryInput.value,
            serial_number: serialInput.value.trim(),
            status: statusInput.value
        };

        if (!equipmentData.name ||
            !equipmentData.category ||
            !equipmentData.serial_number) {
            alert("Please complete all required fields.");
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;
        submitButton.textContent = "Saving...";

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(equipmentData)
            });

            await handleResponse(response);

            form.reset();
            formCard.hidden = true;

            await loadEquipment();

        } catch (error) {
            console.error("Equipment registration error:", error);
            alert(error.message);

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Save Equipment";
        }
    });

    search.addEventListener("input", () => {
        const query = search.value.toLowerCase();

        const filtered = allEquipment.filter(item =>
            [
                item.id,
                item.name,
                item.category,
                item.serial_number,
                item.status
            ].some(value =>
                String(value ?? "").toLowerCase().includes(query)
            )
        );

        displayEquipment(filtered);
    });

    loadEquipment();

});
