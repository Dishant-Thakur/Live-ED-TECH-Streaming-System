const courseForm = document.getElementById("courseForm");
const thumbnailInput = document.getElementById("thumbnail");
const thumbnailPreview = document.getElementById("thumbnailPreview");

const previewPlaceholder = document.getElementById("previewPlaceholder");
const previewStatus = document.getElementById("previewStatus");
const imageError = document.getElementById("imageError");

const courseMessage = document.getElementById("courseMessage");
const createCourseBtn = document.getElementById("createCourseBtn");

thumbnailInput.addEventListener("input", () => {
    const imageUrl = thumbnailInput.value.trim();

    thumbnailPreview.style.display = "none";
    previewPlaceholder.style.display = "block";

    imageError.textContent = "";
    previewStatus.textContent = "Loading preview...";

    if (!imageUrl) {
        previewStatus.textContent = "No image selected";
        return;
    }

    try {
        const url = new URL(imageUrl);

        if (!["http:", "https:"].includes(url.protocol)) {
            throw new Error("Invalid image URL");
        }

        thumbnailPreview.onload = () => {
            thumbnailPreview.style.display = "block";
            previewPlaceholder.style.display = "none";
            previewStatus.textContent = "Image loaded successfully";
        };

        thumbnailPreview.onerror = () => {
            thumbnailPreview.style.display = "none";
            previewPlaceholder.style.display = "block";
            previewStatus.textContent = "Preview unavailable";
            imageError.textContent = "Unable to load this image URL.";
        };

        thumbnailPreview.src = url.href;

    } catch (error) {
        previewStatus.textContent = "Invalid URL";
        imageError.textContent = "Please enter a valid image URL.";
    }
});


function showMessage(message, type) {
    courseMessage.textContent = message;
    courseMessage.className = `message ${type}`;
}

courseForm.addEventListener("submit", async (event) => {

    event.preventDefault();
    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const thumbnail = thumbnailInput.value.trim();
    const price = Number(document.getElementById("price").value);

    const originalPrice = Number(
        document.getElementById("originalPrice").value
    );

    if (!title || !description || !thumbnail) {
        showMessage("Please fill in all required fields.", "error");
        return;
    }

    if (!Number.isFinite(price) || !Number.isFinite(originalPrice) ||
        price < 0 || originalPrice < price) {

        showMessage(
            "Please enter valid prices. Original price must be at least the selling price.",
            "error"
        );

        return;
    }

    // Check that thumbnail is a valid HTTP(S) URL
    try {
        const imageUrl = new URL(thumbnail);

        if (!["http:", "https:"].includes(imageUrl.protocol)) {
            throw new Error("Invalid URL protocol");
        }

    } catch (error) {
        showMessage("Please provide a valid thumbnail image URL.", "error");
        return;
    }

    try {

        createCourseBtn.disabled = true;

        createCourseBtn.innerHTML = `
            <span>Creating Course...</span>
        `;

        const response = await fetch("/api/courses", {
            method: "POST",
            credentials: "include",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title,
                description,
                thumbnail,
                price,
                originalPrice
            })
        });

        const data = await response.json();

        if (!response.ok || !data.status) {
            throw new Error(data.message || "Course creation failed.");
        }

        showMessage(
            "Course created successfully! It is currently unpublished.",
            "success"
        );

        courseForm.reset();

        thumbnailPreview.removeAttribute("src");
        thumbnailPreview.style.display = "none";

        previewPlaceholder.style.display = "block";
        previewStatus.textContent = "No image selected";

        setTimeout(() => {
            window.location.href = "/admin/dashboard";
        }, 1500);

    } catch (error) {

        console.error("Course creation error:", error);
        showMessage(error.message, "error");

    } finally {

        createCourseBtn.disabled = false;
        createCourseBtn.innerHTML = `
            <span>Create Course</span>
            <span>→</span>
        `;
    }
});

courseForm.addEventListener("reset", () => {

    setTimeout(() => {
        thumbnailPreview.removeAttribute("src");
        thumbnailPreview.style.display = "none";

        previewPlaceholder.style.display = "block";
        previewStatus.textContent = "No image selected";

        imageError.textContent = "";
        courseMessage.className = "message";
        courseMessage.textContent = "";
    }, 0);

});
