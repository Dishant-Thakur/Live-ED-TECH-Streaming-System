const Course = require("../models/courseModel");

const getPublishedCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            isPublished: true
        }).sort({ createdAt: -1 });

        console.log("Courses fetched:", courses.length);

        return res.status(200).json({
            success: true,
            courses
        });

    } catch (error) {
        console.error("GET PUBLISHED COURSES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = getPublishedCourses;