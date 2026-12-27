
const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    createIssue,
    getIssues,
    assignIssue,
    updateIssueStatus
} = require("../controllers/issueController");

// Protect every issue route
router.use(protect);

// Report a new issue
router.post("/", createIssue);

// Get all issues
router.get("/", getIssues);

router.patch("/:id/assign", assignIssue);

router.patch("/:id/status", updateIssueStatus);

module.exports = router;
