document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  const closeSidebar = () => {
    sidebar.classList.remove("show");
    backdrop.classList.remove("show");
  };

  document.getElementById("menuToggle")?.addEventListener("click", () => {
    sidebar.classList.add("show");
    backdrop.classList.add("show");
  });
  document
    .getElementById("sidebarClose")
    ?.addEventListener("click", closeSidebar);
  backdrop?.addEventListener("click", closeSidebar);
  document.querySelectorAll(".side-nav .nav-link").forEach((link) =>
    link.addEventListener("click", () => {
      document
        .querySelectorAll(".side-nav .nav-link")
        .forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
      if (innerWidth < 992) closeSidebar();
    }),
  );

  const search = document.getElementById("globalSearch");
  search?.addEventListener("input", () => {
    const term = search.value.trim().toLowerCase();
    document.querySelectorAll(".table-panel").forEach((panel) => {
      const rows = [...panel.querySelectorAll("tbody tr")];
      let shown = 0;
      rows.forEach((row) => {
        const match = row.innerText.toLowerCase().includes(term);
        row.classList.toggle("d-none", !match);
        if (match) shown++;
      });
      panel
        .querySelector(".empty-search")
        ?.classList.toggle("d-none", shown > 0 || term === "");
    });
  });

  const toastEl = document.getElementById("dashboardToast");
  const toast = toastEl ? new bootstrap.Toast(toastEl, { delay: 2500 }) : null;
  const logout = () => {
    if (confirm("Are you sure you want to log out?")) {
      document.getElementById("toastMessage").textContent =
        "Connect this button to your Edunest logout API.";
      toast?.show();
    }
  };
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      search?.focus();
    }
    if (e.key === "Escape") closeSidebar();
  });
});

async function getUsersData() {
  const totalUsers = document.getElementById("total_users");
  const totalCourses = document.getElementById("total_courses");
  const tableHead = document.getElementById("tableHead");
  const courseTableBody = document.getElementById("courseTableBody");

  try {
    const response = await fetch("/api/v1/auth/getData", {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || "Unable to fetch dashboard data.");
    }

    totalUsers.textContent = data.count;
    totalCourses.textContent = data.courses;
    tableHead.replaceChildren();

    data.information.forEach((user, index) => {
      tableHead.innerHTML += `
                <tr>
                    <td>${index + 1}</td>
                    <td>
                        <span class="table-person">
                            <span class="person-avatar avatar-a">
                                ${user.name.slice(0, 2).toUpperCase()}
                            </span>
                            ${user.name}
                        </span>
                    </td>
                    <td>${user.phone}</td>
                    <td>
                        <span class="role-pill student">
                            ${user.role}
                        </span>
                    </td>
                </tr>
            `;
    });

    courseTableBody.replaceChildren();
    
    if (!data.course_details || data.course_details.length === 0) {
      courseTableBody.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center py-4">
                        No courses data available.
                    </td>
                </tr>
            `;
      return;
    }

    data.course_details.forEach((course, index) => {
      courseTableBody.innerHTML += `
                <tr>
                    <td>${index + 1}</td>
                    <td>
                        <span class="course-cell">
                            <span class="course-thumb thumb-blue">
                                <i class="bi bi-code-slash"></i>
                            </span>
                            ${course.title}
                        </span>
                    </td>
                    <td>${course.price}</td>
                    <td>
                        <span class="role-pill student">${course.isPublished}
                        </span>
                    </td>
                </tr>
            `;
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
  }
}
getUsersData();

const logoutBtn = document.getElementById("logoutBtn");
const profileLogout = document.getElementById("profileLogout");

logoutBtn?.addEventListener("click", adminLogout);
profileLogout?.addEventListener("click", adminLogout);

async function adminLogout() {
    const confirmed = window.confirm("Are you sure you want to logout?");

    if (!confirmed) return;

    try {
        const response = await fetch("/api/v1/auth/adminLogout", {
            method: "POST",
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok || !data.success)
          throw new Error(data.message || "Admin logout failed.");
        
        window.location.replace("/index.html");

    } catch (error) {
        console.error("Admin logout error:", error);
        alert("Logout failed. Please try again.");
    }
}
