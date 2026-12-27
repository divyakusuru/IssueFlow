
const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    createIssue,
    getIssues
} = require("../controllers/issueController");

// Protect every issue route
router.use(protect);

// Report a new issue
router.post("/", createIssue);

// Get all issues
router.get("/", getIssues);

module.exports = router;
