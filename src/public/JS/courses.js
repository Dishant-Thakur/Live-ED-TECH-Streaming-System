const coursesSlider = document.getElementById("coursesSlider");
const coursePrev = document.getElementById("coursePrev");
const courseNext = document.getElementById("courseNext");

if (coursesSlider && coursePrev && courseNext) {
    function updateCourseButtons() {
        const maxScroll =
            coursesSlider.scrollWidth - coursesSlider.clientWidth;

        coursePrev.disabled = coursesSlider.scrollLeft <= 5;

        courseNext.disabled =
            coursesSlider.scrollLeft >= maxScroll - 5;
    }

    courseNext.addEventListener("click", function () {
        coursesSlider.scrollBy({
            left: coursesSlider.clientWidth * 0.8,
            behavior: "smooth"
        });
    });

    coursePrev.addEventListener("click", function () {
        coursesSlider.scrollBy({
            left: -coursesSlider.clientWidth * 0.8,
            behavior: "smooth"
        });
    });

    coursesSlider.addEventListener("scroll", updateCourseButtons);
    window.addEventListener("resize", updateCourseButtons);
    updateCourseButtons();
}

const coursesRow = document.getElementById("coursesRow");
async function fetchPublishedCourses() {
    if (!coursesRow) {
        console.error("coursesRow element not found.");
        return;
    }

    try {
        const response = await fetch("/api/courses/published", {
            method: "GET"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Failed to fetch courses."
            );
        }

        const courses = result.courses || [];

        renderPublishedCourses(courses);

    } catch (error) {
        console.error("Course fetching error:", error);

        coursesRow.innerHTML = `
            <div class="col-12 text-center py-4">
                <p>Unable to load courses. Please try again later.</p>
            </div>
        `;
    }
}

function renderPublishedCourses(courses) {
    coursesRow.replaceChildren();

    if (!courses.length) {
        const column = document.createElement("div");
        column.className = "col-12 text-center py-4";
        const message = document.createElement("p");
        message.textContent = "No courses available currently.";

        column.appendChild(message);
        coursesRow.appendChild(column);

        return;
    }

    courses.forEach(course => {

        const courseColumn = document.createElement("div");
        courseColumn.className = "col-12 col-sm-6 col-xl-3";
        const card = document.createElement("div");
        card.className = "course-card";
        const imageContainer = document.createElement("div");
        imageContainer.className = "course-image";

        const image = document.createElement("img");
        image.src = course.thumbnail;
        image.alt = course.title;
        image.loading = "lazy";
        const tag = document.createElement("span");

        tag.className = "course-tag";
        tag.textContent = "NEW";
        imageContainer.append(image, tag);
        const body = document.createElement("div");

        body.className = "course-body";

        const category = document.createElement("span");
        category.className = "course-category";
        category.textContent = course.category || "Web Development";
        const title = document.createElement("h5");

        title.textContent = course.title;
        const description = document.createElement("p");

        description.className = "fs-6";
        description.textContent = course.description;


        const pricing = document.createElement("div");
        pricing.className = "course-pricing";
        const priceContainer = document.createElement("div");
        const currentPrice = document.createElement("span");
        currentPrice.className = "current-price";

        currentPrice.textContent =
            `₹${Number(course.price).toLocaleString("en-IN")}`;

        priceContainer.appendChild(currentPrice);


        if (Number(course.discountPercentage) > 0) {

            const oldPrice = document.createElement("span");

            oldPrice.className = "old-price";

            oldPrice.textContent =
                `₹${Number(course.originalPrice).toLocaleString("en-IN")}`;

            priceContainer.appendChild(oldPrice);

            const discount = document.createElement("span");
            discount.className = "discount-badge";
            discount.textContent =
                `${course.discountPercentage}% OFF`;

            pricing.append(priceContainer, discount);

        } else {
            pricing.appendChild(priceContainer);
        }


        const detailsLink = document.createElement("a");
        detailsLink.href =
            `/course/${encodeURIComponent(course._id)}`;

        detailsLink.className = "course-details";
        detailsLink.textContent = "View Details ";


        const icon = document.createElement("i");
        icon.className = "bi bi-arrow-up-right";

        detailsLink.appendChild(icon);
        body.append(
            category,
            title,
            description,
            pricing,
            detailsLink
        );

        card.append(imageContainer, body);
        courseColumn.appendChild(card);
        coursesRow.appendChild(courseColumn);
    });

    if (coursesSlider && coursePrev && courseNext) {
        requestAnimationFrame(() => {
            coursePrev.disabled = coursesSlider.scrollLeft <= 5;

            const maxScroll =
                coursesSlider.scrollWidth - coursesSlider.clientWidth;

            courseNext.disabled =
                coursesSlider.scrollLeft >= maxScroll - 5;
        });
    }
}
fetchPublishedCourses();