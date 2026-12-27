
const Project = require("../models/Project");

// Create Project
const createProject = async (req, res) => {

    try {

        const { name, description } = req.body;

        // Validate input
        if (!name || !description) {
            return res.status(400).json({
                success: false,
                message: "Name and description are required"
            });
        }

        // Create project in database
        const project = await Project.create({
            name,
            description
        });

        // Send response
        res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

module.exports = { createProject };
