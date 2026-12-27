const Comment = require("../models/Comment");
const Issue = require("../models/Issue");
const mongoose = require("mongoose");

// Add a comment to an issue
const addComment = async (req, res) => {
    try {
        const { issueId } = req.params;
        const { message } = req.body;

        // Validate issue ID
        if (!mongoose.Types.ObjectId.isValid(issueId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid issue ID"
            });
        }

        // Validate comment message
        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment message is required"
            });
        }

        if (message.trim().length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot exceed 1000 characters"
            });
        }

        // Check whether the issue exists
        const issue = await Issue.findById(issueId);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        // Create comment using the logged-in user's ID
        const comment = await Comment.create({
            issue: issueId,
            user: req.user.id,
            message: message.trim()
        });

        // Include user details in response
        const populatedComment = await Comment.findById(comment._id)
            .populate("user", "name email");

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            data: populatedComment
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to add comment",
            error: error.message
        });
    }
};


// Get all comments belonging to an issue
const getComments = async (req, res) => {
    try {
        const { issueId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(issueId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid issue ID"
            });
        }

        const issue = await Issue.findById(issueId);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        const comments = await Comment.find({ issue: issueId })
            .populate("user", "name email")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            success: true,
            count: comments.length,
            data: comments
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch comments",
            error: error.message
        });
    }
};


module.exports = {
    addComment,
    getComments
};