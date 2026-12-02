const express = require("express");
const router = express.Router();

const {
  createCourse,
  getAllCourses,
  toggleCoursePublish,
  getPublishedCourses,
} = require("../controllers/coursesController");

const { allowRoles } = require("../middlewares/authMiddleware");

router.post("/", allowRoles("admin"), createCourse);
router.get("/admin/all", allowRoles("admin"), getAllCourses);
router.patch("/:id/publish", allowRoles("admin"), toggleCoursePublish);
router.get("/published", getPublishedCourses);

module.exports = router;
