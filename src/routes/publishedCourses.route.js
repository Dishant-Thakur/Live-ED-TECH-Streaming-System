const express = require('express');
const router = express.Router();
const getPublishedCourses = require("../controllers/getPublishedCoursesController");

router.get("/published", getPublishedCourses);
module.exports = router;