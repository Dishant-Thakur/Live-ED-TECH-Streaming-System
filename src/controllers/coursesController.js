const Course = require("../models/coursesModel");
const createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            thumbnail,
            price,
            originalPrice
        } = req.body;

        if (!title || !description || !thumbnail ||
            price === undefined || originalPrice === undefined) {
            return res.status(400).json({
                success: false,
                message: "All course fields are required."
            });
        }

        const sellingPrice = Number(price);
        const actualPrice = Number(originalPrice);

        if (
            !Number.isFinite(sellingPrice) ||
            !Number.isFinite(actualPrice) ||
            sellingPrice < 0 ||
            actualPrice <= 0 ||
            sellingPrice > actualPrice
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid course prices."
            });
        }

        const course = await Course.create({
            title,
            description,
            thumbnail,
            price: sellingPrice,
            originalPrice: actualPrice,
            isPublished: true
        });

        return res.status(201).json({
            success: true,
            message: "Course created and published successfully.",
            course
        });

    } catch (error) {
        console.error("Create course error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create course."
        });
    }
};

const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find()
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: courses.length,
            courses
        });

    } catch (error) {
        console.error("Get courses error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch courses."
        });
    }
};

const toggleCoursePublish = async (req, res) => {
    try {
        const { id } = req.params;

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        course.isPublished = !course.isPublished;

        await course.save();

        return res.status(200).json({
            success: true,
            message: course.isPublished
                ? "Course published successfully."
                : "Course unpublished successfully.",
            course
        });

    } catch (error) {
        console.error("Toggle course error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update course status."
        });
    }
};

const getPublishedCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            isPublished: true
        })
        .sort({ createdAt: -1 })
        .lean();

        return res.status(200).json({
            success: true,
            count: courses.length,
            courses
        });

    } catch (error) {
        console.error("Published courses error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch published courses."
        });
    }
};

module.exports = {
    createCourse,
    getAllCourses,
    toggleCoursePublish,
    getPublishedCourses
};
