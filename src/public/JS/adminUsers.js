
document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchUsers");
    const clearSearch = document.getElementById("clearSearch");
    const tableBody = document.getElementById("usersTableBody");
    const totalUsers = document.getElementById("totalUsers");
    const resultText = document.getElementById("resultText");

    let searchTimer;
    let currentRequest;

    async function getUsers(search = "") {
        if (currentRequest) {
            currentRequest.abort();
        }

        currentRequest = new AbortController();
        showMessage("Loading users...");

        try {

            const response = await fetch(
                `/api/v1/users?search=${encodeURIComponent(search)}`,
                {
                    method: "GET",
                    credentials: "include",
                    signal: currentRequest.signal
                }
            );

            const contentType = response.headers.get("content-type");

            if (!contentType || !contentType.includes("application/json")) {
                throw new Error(
                    `Expected JSON but received HTTP ${response.status}`
                );
            }

            const data = await response.json();

            if (!response.ok || data.success !== true) {
                throw new Error(data.message || "Unable to fetch users");
            }

            totalUsers.textContent = data.count;

            resultText.textContent = search
                ? `Found ${data.count} matching users`
                : `Showing ${data.count} registered users`;

            renderUsers(data.information);

        } catch (error) {

            if (error.name === "AbortError") return;

            console.error("Error fetching users:", error);
            totalUsers.textContent = "0";
            resultText.textContent = "Unable to load users";

            showMessage(error.message || "Something went wrong while fetching users.");

        }
    }

    function renderUsers(users) {

        tableBody.replaceChildren();

        if (!users || users.length === 0) {
            showMessage("No users found.");
            return;
        }

        users.forEach((user, index) => {

            const row = document.createElement("tr");

            const serialCell = document.createElement("td");
            serialCell.textContent = index + 1;

            const nameCell = document.createElement("td");
            nameCell.textContent = user.name || "Unknown";

            const emailCell = document.createElement("td");
            emailCell.textContent = user.email || "N/A";

            const phoneCell = document.createElement("td");
            phoneCell.textContent = user.phone || "N/A";

            const roleCell = document.createElement("td");
            const role = document.createElement("span");

            const roleName = (user.role || "other").toLowerCase();

            role.className = "role-pill";

            if (roleName === "user") {
                role.classList.add("role-user");
            } else if (roleName === "faculty") {
                role.classList.add("role-faculty");
            } else if (roleName === "admin") {
                role.classList.add("role-admin");
            } else {
                role.classList.add("role-other");
            }

            role.textContent = user.role || "Other";

            roleCell.appendChild(role);

            row.append(
                serialCell,
                nameCell,
                emailCell,
                phoneCell,
                roleCell
            );

            tableBody.appendChild(row);

        });
    }

    function showMessage(message) {

        tableBody.replaceChildren();
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.className = "empty-state";
        cell.textContent = message;

        row.appendChild(cell);
        tableBody.appendChild(row);
    }

    searchInput.addEventListener("input", () => {

        const search = searchInput.value.trim();
        clearSearch.classList.toggle("show", search.length > 0);

        clearTimeout(searchTimer);

        searchTimer = setTimeout(() => {
            getUsers(search);
        }, 350);

    });

    clearSearch.addEventListener("click", () => {

        searchInput.value = "";
        clearSearch.classList.remove("show");

        clearTimeout(searchTimer);
        getUsers("");

    });

    getUsers();

});
