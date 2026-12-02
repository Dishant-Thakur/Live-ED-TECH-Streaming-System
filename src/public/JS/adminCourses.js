const userCoursesContainer = document.getElementById("userCoursesContainer");
async function loadPublishedCourses() {
    try {
        const response = await fetch("/api/courses/published");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load courses.");
        }
        renderUserCourses(data.courses);

    } catch (error) {
        console.error("User courses error:", error);
        userCoursesContainer.textContent = "Unable to load courses.";
    }
}

function renderUserCourses(courses) {
    userCoursesContainer.replaceChildren();

    if (!courses || courses.length === 0) {
        userCoursesContainer.textContent = "No courses are available currently.";
        return;
    }

    courses.forEach(course => {
        const column = document.createElement("div");
        column.className = "col-lg-4 col-md-6";

        const card = document.createElement("div");
        card.className = "card h-100 shadow-sm";

        const image = document.createElement("img");
        image.src = course.thumbnail;
        image.alt = course.title;
        image.className = "card-img-top";
        image.style.height = "200px";
        image.style.objectFit = "cover";

        const body = document.createElement("div");
        body.className = "card-body";

        const title = document.createElement("h5");
        title.className = "card-title";
        title.textContent = course.title;

        const description = document.createElement("p");
        description.className = "card-text text-muted";
        description.textContent = course.description;

        const pricing = document.createElement("div");
        pricing.className = "d-flex align-items-center gap-2 mb-3";

        const sellingPrice = document.createElement("strong");
        sellingPrice.className = "fs-5 text-success";
        sellingPrice.textContent =
            `₹${Number(course.price).toLocaleString("en-IN")}`;

        const originalPrice = document.createElement("del");
        originalPrice.className = "text-muted";
        originalPrice.textContent =
            `₹${Number(course.originalPrice).toLocaleString("en-IN")}`;

        const discount = document.createElement("span");
        discount.className = "badge bg-success";
        discount.textContent = `${course.discountPercentage}% OFF`;

        pricing.append(sellingPrice, originalPrice, discount);

        const viewButton = document.createElement("a");
        viewButton.href = `/course/${encodeURIComponent(course._id)}`;
        viewButton.className = "btn btn-primary w-100";
        viewButton.textContent = "View Course";

        body.append(title, description, pricing, viewButton);
        card.append(image, body);
        column.appendChild(card);

        userCoursesContainer.appendChild(column);
    });
}
loadPublishedCourses();
