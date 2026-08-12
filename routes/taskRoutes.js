// routes/taskRoutes.js
// Defines the URLs for task CRUD operations.
// Every route here is protected by authMiddleware, meaning a
// valid JWT must be sent for these requests to succeed.

const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  downloadTasksPdf,
} = require("../controllers/taskController");

// All routes below require a logged-in user
router.use(authMiddleware);

router.get("/", getTasks); // GET /api/tasks  (supports ?date=YYYY-MM-DD)
router.get("/pdf", downloadTasksPdf);
router.get("/:id", getTaskById); // GET /api/tasks/:id
router.post("/", createTask); // POST /api/tasks
router.put("/:id", updateTask); // PUT /api/tasks/:id
router.delete("/:id", deleteTask); // DELETE /api/tasks/:id

module.exports = router;
