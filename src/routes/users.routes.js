const express = require('express');
const router = express.Router();
const getUsersData = require("../controllers/usersDataController");
const { allowRoles } = require("../middlewares/authMiddleware");

router.get("/auth/getData", (req, res, next) => {
    next();
}, allowRoles("admin"), getUsersData);

module.exports = router;