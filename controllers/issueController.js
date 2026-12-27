
const Issue = require("../models/Issue");
const Project = require("../models/Project");
const User = require("../models/User");
const mongoose = require("mongoose");

const createIssue = async (req, res) => {
    try {
        const { title, description, project, priority } = req.body;

        // 1. Validate required fields
        if (!title || !description || !project) {
            return res.status(400).json({
                success: false,
                message: "Title, description and project are required"
            });
        }

        // 2. Check whether project exists
        const existingProject = await Project.findById(project);

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // 3. Create issue
        const issue = await Issue.create({
            title,
            description,
            project,
            reportedBy: req.user.id,
            priority
        });

        // 4. Send response
        return res.status(201).json({
            success: true,
            message: "Issue created successfully",
            data: issue
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create issue",
            error: error.message
        });
    }
};

const getIssues = async (req, res) => {
    try {
        const { status, priority, project, assignedTo, search } = req.query;

        // Build a filter dynamically
        const filter = {};

        // 1. Filter by status
        const allowedStatuses = [
            "Open",
            "In Progress",
            "Resolved",
            "Closed"
        ];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid issue status"
                });
            }

            filter.status = status;
        }

        // 2. Filter by priority
        const allowedPriorities = [
            "Low",
            "Medium",
            "High",
            "Critical"
        ];

        if (priority) {
            if (!allowedPriorities.includes(priority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid issue priority"
                });
            }

            filter.priority = priority;
        }

        // 3. Filter by project ID
        if (project) {
            if (!mongoose.Types.ObjectId.isValid(project)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid project ID"
                });
            }

            filter.project = project;
        }

        // 4. Filter by assigned developer ID
        if (assignedTo) {
            if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid developer ID"
                });
            }

            filter.assignedTo = assignedTo;
        }

        // 5. Search in issue title and description
        if (search && search.trim()) {
            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { title: { $regex: escapedSearch, $options: "i" } },
                { description: { $regex: escapedSearch, $options: "i" } }
            ];
        }

        // Fetch matching issues
        const issues = await Issue.find(filter)
            .populate("project", "name")
            .populate("reportedBy", "name email")
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: issues.length,
            data: issues
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch issues",
            error: error.message
        });
    }
};
const assignIssue = async (req, res) => {
    try {
        // 1. Get issue ID from URL
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
        success: false,
        message: "Invalid issue ID"
    });
}

const allowedPriorities = ["Low", "Medium", "High", "Critical"];

if (priority && !allowedPriorities.includes(priority)) {
    return res.status(400).json({
        success: false,
        message: "Invalid priority"
    });
}

        // 2. Get developer ID from request body
        const { assignedTo } = req.body;

        // 3. Validate developer ID
        if (!assignedTo || !mongoose.Types.ObjectId.isValid(assignedTo)) {
            return res.status(400).json({
                success: false,
                message: "Valid developer ID is required"
            });
        }

        // 4. Find the issue
        const issue = await Issue.findById(id);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        // 5. Find the user
        const developer = await User.findById(assignedTo);

        if (!developer) {
            return res.status(404).json({
                success: false,
                message: "Developer not found"
            });
        }

        // 6. Check developer role
        if (developer.role !== "developer") {
            return res.status(400).json({
                success: false,
                message: "Issue can only be assigned to a developer"
            });
        }

        // 7. Update assignment
        issue.assignedTo = developer._id;

        await issue.save();

        // 8. Return updated issue
        const updatedIssue = await Issue.findById(id)
            .populate("assignedTo", "name email")
            .populate("reportedBy", "name email")
            .populate("project", "name");

        return res.status(200).json({
            success: true,
            message: "Issue assigned successfully",
            data: updatedIssue
        });

        

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to assign issue",
            error: error.message
        });
    }
};


const updateIssueStatus = async (req, res) => {
    try {
        // 1. Get issue ID and new status
        const { id } = req.params;
        const { status } = req.body;

        // 2. Validate issue ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid issue ID"
            });
        }

        // 3. Validate status
        const allowedStatuses = [
            "Open",
            "In Progress",
            "Resolved",
            "Closed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid issue status"
            });
        }

        // 4. Find issue
        const issue = await Issue.findById(id);

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        // 5. Define allowed transitions
        const transitions = {
            "Open": ["In Progress"],
            "In Progress": ["Resolved"],
            "Resolved": ["Closed", "In Progress"],
            "Closed": []
        };

        // 6. Check whether transition is allowed
        if (!transitions[issue.status].includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from ${issue.status} to ${status}`
            });
        }

        // 7. Update status
        issue.status = status;

        await issue.save();

        // 8. Return updated issue
        return res.status(200).json({
            success: true,
            message: "Issue status updated successfully",
            data: issue
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update issue status",
            error: error.message
        });
    }
};

module.exports = {
    createIssue,
    getIssues,
    assignIssue,
    updateIssueStatus
};
