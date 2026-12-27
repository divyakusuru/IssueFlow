
const authorizeRoles = (...allowedRoles) => {

    return (req, res, next) => {

        // Check authentication
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Not authenticated"
            });
        }

        // Check authorization
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to perform this action"
            });
        }

        // Allow the request
        next();
    };
};

module.exports = authorizeRoles;
