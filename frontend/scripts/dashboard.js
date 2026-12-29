document.addEventListener("DOMContentLoaded", function () {

    async function loadRecentActivities() {

        const table = document.getElementById("activityTable");

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/api/recent-activities"
            );

            if (!response.ok) {
                throw new Error("Failed to fetch activities");
            }

            const activities = await response.json();

            table.innerHTML = "";

            if (activities.length === 0) {
                table.innerHTML = `
                    <tr>
                        <td colspan="3">No recent activities found.</td>
                    </tr>
                `;
                return;
            }

            activities.forEach(item => {

                const row = document.createElement("tr");

                const activityCell = document.createElement("td");
                activityCell.textContent = item.activity;

                const detailsCell = document.createElement("td");
                detailsCell.textContent = item.details || "-";

                const dateCell = document.createElement("td");
                dateCell.textContent =
                    new Date(item.created_at).toLocaleString();

                row.appendChild(activityCell);
                row.appendChild(detailsCell);
                row.appendChild(dateCell);

                table.appendChild(row);
            });

        } catch (error) {
            console.error("Activity loading error:", error);

            table.innerHTML = `
                <tr>
                    <td colspan="3">
                        Unable to load recent activities.
                    </td>
                </tr>
            `;
        }
    }

    loadRecentActivities();

    // Refresh activities every 5 seconds.
    setInterval(loadRecentActivities, 5000);

});