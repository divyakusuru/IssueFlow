
const Issue = require("../models/Issue");
const Project = require("../models/Project");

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
        const issues = await Issue.find()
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

module.exports = {
    createIssue,
    getIssues
};
