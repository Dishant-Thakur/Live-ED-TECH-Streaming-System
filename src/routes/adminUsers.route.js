const express = require("express");
const router = express.Router();

const getUsers = require("../controllers/adminUsersController");
const { allowRoles } = require("../middlewares/authMiddleware");

router.get("/users", allowRoles("admin"), (req, res, next) => {
    next();
}, getUsers);

module.exports = router;