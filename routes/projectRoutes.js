
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    createProject
} = require("../controllers/projectController");

// Authentication: All routes require a valid JWT
router.use(protect);

// Authorization: Only admins can create projects
router.post(
    "/",
    authorizeRoles("admin"),
    createProject
);

module.exports = router;
