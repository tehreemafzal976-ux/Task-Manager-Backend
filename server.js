// server.js
// This is the entry point of the backend application.
// It creates the Express app, wires up middleware and routes,
// and starts the server listening on a port.

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// ------------------------------------------------------------
// Middleware
// ------------------------------------------------------------

// Allow the React frontend (running on a different port) to call this API
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:8080",
  })
);

// Parse incoming JSON request bodies into req.body
app.use(express.json());

// ------------------------------------------------------------
// Routes
// ------------------------------------------------------------

// Health check route
app.get("/", (req, res) => {
  res.status(200).json({ message: "To-Do List API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Catch-all for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// ------------------------------------------------------------
// Start server
// ------------------------------------------------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
