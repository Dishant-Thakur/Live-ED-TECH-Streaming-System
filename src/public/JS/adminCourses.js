const courseForm = document.getElementById("courseForm");
const coursesTableBody = document.getElementById("coursesTableBody");
const messageBox = document.getElementById("messageBox");

const totalCoursesElement = document.getElementById("totalCourses");
const publishedCoursesElement = document.getElementById("publishedCourses");
const unpublishedCoursesElement = document.getElementById("unpublishedCourses");

const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const thumbnailInput = document.getElementById("thumbnail");
const originalPriceInput = document.getElementById("originalPrice");
const priceInput = document.getElementById("price");

const discountPercentageElement = document.getElementById("discountPercentage");
const sellingPricePreview = document.getElementById("sellingPricePreview");

const previewContainer = document.getElementById("previewContainer");
const thumbnailPreview = document.getElementById("thumbnailPreview");

const createCourseBtn = document.getElementById("createCourseBtn");
const refreshCoursesBtn = document.getElementById("refreshCourses");


function showMessage(message, type = "success") {
    messageBox.textContent = message;
    messageBox.className = `alert alert-${type}`;
}

function hideMessage() {
    messageBox.textContent = "";
    messageBox.className = "alert d-none";
}

function updatePricePreview() {
    const originalPrice = Number(originalPriceInput.value);
    const price = Number(priceInput.value);

    const validPrices =
        originalPrice > 0 &&
        price >= 0 &&
        price <= originalPrice;

    if (!validPrices) {
        discountPercentageElement.textContent = "0% OFF";
        sellingPricePreview.textContent = "₹0";
        return;
    }

    const discount = Math.round(
        ((originalPrice - price) / originalPrice) * 100
    );

    discountPercentageElement.textContent = `${discount}% OFF`;

    sellingPricePreview.textContent =
        `₹${price.toLocaleString("en-IN")}`;
}

originalPriceInput.addEventListener("input", updatePricePreview);
priceInput.addEventListener("input", updatePricePreview);


thumbnailInput.addEventListener("input", function () {
    const imageUrl = thumbnailInput.value.trim();

    if (!imageUrl) {
        previewContainer.classList.add("d-none");
        thumbnailPreview.removeAttribute("src");
        return;
    }

    thumbnailPreview.src = imageUrl;

    thumbnailPreview.onload = function () {
        previewContainer.classList.remove("d-none");
    };

    thumbnailPreview.onerror = function () {
        previewContainer.classList.add("d-none");
    };
});

async function createCourse(courseData) {
    try {
        createCourseBtn.disabled = true;
        createCourseBtn.textContent = "Creating...";

        const response = await fetch("/api/courses", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(courseData)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Course creation failed.");
        }

        showMessage(
            data.message || "Course created successfully!",
            "success"
        );

        courseForm.reset();

        previewContainer.classList.add("d-none");
        thumbnailPreview.removeAttribute("src");

        updatePricePreview();

        await loadAllCourses();

    } catch (error) {
        console.error("Create course error:", error);

        showMessage(error.message, "danger");

    } finally {
        createCourseBtn.disabled = false;
        createCourseBtn.innerHTML =
            '<i class="bi bi-plus-lg"></i> Create Course';
    }
}

courseForm.addEventListener("submit", function (event) {
    event.preventDefault();

    hideMessage();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const thumbnail = thumbnailInput.value.trim();

    const originalPrice = Number(originalPriceInput.value);
    const price = Number(priceInput.value);

    if (!title || !description || !thumbnail) {
        showMessage("Please fill in all required fields.", "danger");
        return;
    }

    if (
        !Number.isFinite(originalPrice) ||
        !Number.isFinite(price) ||
        originalPrice <= 0 ||
        price < 0
    ) {
        showMessage("Please enter valid course prices.", "danger");
        return;
    }

    if (price > originalPrice) {
        showMessage(
            "Selling price cannot exceed original price.",
            "danger"
        );
        return;
    }

    const courseData = {
        title,
        description,
        thumbnail,
        originalPrice,
        price
    };

    createCourse(courseData);
});

async function loadAllCourses() {
    try {
        coursesTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    Loading courses...
                </td>
            </tr>
        `;

        const response = await fetch("/api/courses/admin/all", {
            method: "GET",
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load courses.");
        }

        const courses = data.courses || [];

        updateCourseStatistics(courses);
        renderCourses(courses);

    } catch (error) {
        console.error("Load courses error:", error);

        coursesTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    Unable to load courses. Please try again.
                </td>
            </tr>
        `;

        showMessage(error.message, "danger");
    }
}

function updateCourseStatistics(courses) {
    const total = courses.length;

    const published = courses.filter(
        course => course.isPublished === true
    ).length;

    const unpublished = total - published;

    totalCoursesElement.textContent = total;
    publishedCoursesElement.textContent = published;
    unpublishedCoursesElement.textContent = unpublished;
}

function renderCourses(courses) {
    coursesTableBody.replaceChildren();

    if (!courses.length) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "text-center py-4";
        cell.textContent = "No courses found. Create your first course.";

        row.appendChild(cell);
        coursesTableBody.appendChild(row);

        return;
    }

    courses.forEach(course => {
        const row = document.createElement("tr");
        const courseCell = document.createElement("td");

        const courseWrapper = document.createElement("div");
        courseWrapper.className = "d-flex align-items-center gap-3";

        const image = document.createElement("img");
        image.src = course.thumbnail;
        image.alt = course.title;
        image.style.width = "65px";
        image.style.height = "45px";
        image.style.objectFit = "cover";
        image.style.borderRadius = "6px";

        const courseTitle = document.createElement("strong");
        courseTitle.textContent = course.title;

        courseWrapper.append(image, courseTitle);
        courseCell.appendChild(courseWrapper);

   
        const sellingPriceCell = document.createElement("td");
        sellingPriceCell.textContent =
            `₹${Number(course.price).toLocaleString("en-IN")}`;

        const originalPriceCell = document.createElement("td");
        originalPriceCell.textContent =
            `₹${Number(course.originalPrice).toLocaleString("en-IN")}`;

        const discountCell = document.createElement("td");
        discountCell.textContent =
            `${Number(course.discountPercentage || 0)}% OFF`;


        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");

        if (course.isPublished) {
            statusBadge.className = "badge bg-success";
            statusBadge.textContent = "Published";
        } else {
            statusBadge.className = "badge bg-secondary";
            statusBadge.textContent = "Unpublished";
        }

        statusCell.appendChild(statusBadge);
        const actionCell = document.createElement("td");

        const actionButton = document.createElement("button");

        actionButton.type = "button";

        if (course.isPublished) {
            actionButton.className = "btn btn-sm btn-outline-danger";
            actionButton.textContent = "Unpublish";
        } else {
            actionButton.className = "btn btn-sm btn-outline-success";
            actionButton.textContent = "Publish";
        }

        actionButton.addEventListener("click", function () {
            toggleCoursePublish(course._id, actionButton);
        });

        actionCell.appendChild(actionButton);

        row.append(
            courseCell,
            sellingPriceCell,
            originalPriceCell,
            discountCell,
            statusCell,
            actionCell
        );

        coursesTableBody.appendChild(row);
    });
}

async function toggleCoursePublish(courseId, button) {
    try {
        button.disabled = true;
        button.textContent = "Updating...";

        const response = await fetch(
            `/api/courses/${encodeURIComponent(courseId)}/publish`,
            {
                method: "PATCH",
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to update course status.");
        }

        showMessage(
            data.message || "Course status updated successfully.",
            "success"
        );

        await loadAllCourses();

    } catch (error) {
        console.error("Toggle course error:", error);

        showMessage(error.message, "danger");

        button.disabled = false;
        button.textContent = "Retry";
    }
}

refreshCoursesBtn.addEventListener("click", function () {
    hideMessage();
    loadAllCourses();
});


courseForm.addEventListener("reset", function () {
    setTimeout(() => {
        previewContainer.classList.add("d-none");
        thumbnailPreview.removeAttribute("src");
        updatePricePreview();
        hideMessage();
    }, 0);
});

loadAllCourses();
