
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAllUsers,
    getUserById,
    updateUserRole,
    deleteUser
} = require("../controllers/userController");

// All user management routes require authentication
router.use(protect);

// Only administrators can manage users
router.use(authorizeRoles("admin"));

router.get("/", getAllUsers);

router.get("/:id", getUserById);

router.patch("/:id/role", updateUserRole);

router.delete("/:id", deleteUser);

module.exports = router;
