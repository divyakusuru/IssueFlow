
// 1. Import required packages
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");


// 2. Import database connection
const connectDB = require("./config/db");
const projectRoutes = require("./routes/projectRoutes");
const authRoutes = require("./routes/authRoutes");
const issueRoutes = require("./routes/issueRoutes");
const commentRoutes = require("./routes/commentRoutes");
const userRoutes = require("./routes/userRoutes");

// 3. Load environment variables
const path = require("path");

dotenv.config({
    path: path.join(__dirname, ".env")
});

console.log("Backend directory:", __dirname);
console.log(
    "MongoDB URI loaded:",
    process.env.MONGODB_URI ? "YES" : "NO"
);
console.log(
    "MongoDB URI loaded:",
    process.env.MONGODB_URI ? "YES" : "NO"
);

// 4. Create Express application
const app = express();

// 5. Middleware
app.use(express.json());


app.use(cors({
    origin: process.env.CLIENT_ORIGIN,
    credentials: true
}));
app.use("/api/projects", projectRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/issues", commentRoutes);
app.use("/api/users", userRoutes);
// 6. Basic test route
app.get("/", (req, res) => {
    res.send("Welcome to IssueFlow Backend!");
});

// 7. Start server after database connection
const startServer = async () => {
    try {

        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
