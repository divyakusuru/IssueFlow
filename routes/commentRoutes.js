const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    addComment,
    getComments
} = require("../controllers/commentController");

// All comment routes require authentication
router.use(protect);

// Add a comment
router.post("/:issueId/comments", addComment);

// Get comments for an issue
router.get("/:issueId/comments", getComments);

module.exports = router;