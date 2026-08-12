// controllers/taskController.js
// Contains the logic for creating, reading, updating, and deleting tasks.
// Every query is scoped to req.user.id so users can only ever touch
// their own tasks.

const pool = require("../config/db");

const VALID_PRIORITIES = ["high", "medium", "low"];
const VALID_STATUSES = ["pending", "completed"];

// ----------------------------------------------------------
// GET /api/tasks
// GET /api/tasks?date=YYYY-MM-DD
// ----------------------------------------------------------
async function getTasks(req, res) {
  try {
    const userId = req.user.id;
    const { date } = req.query;

    let query = "SELECT * FROM tasks WHERE user_id = ?";
    const params = [userId];

    if (date) {
      query += " AND date = ?";
      params.push(date);
    }

    query += " ORDER BY date ASC, created_at DESC";

    const [tasks] = await pool.query(query, params);

    return res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching tasks.",
    });
  }
}

// ----------------------------------------------------------
// GET /api/tasks/:id
// ----------------------------------------------------------
async function getTaskById(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [tasks] = await pool.query(
      "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: tasks[0],
    });
  } catch (error) {
    console.error("Get task by id error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching the task.",
    });
  }
}

// ----------------------------------------------------------
// POST /api/tasks
// ----------------------------------------------------------
async function createTask(req, res) {
  try {
    const userId = req.user.id;
    const {
      title,
      description = "",
      date,
      priority = "medium",
      status = "pending",
    } = req.body;

    // Validation
    if (!title || !date) {
      return res.status(400).json({
        success: false,
        message: "Title and date are required.",
      });
    }

    if (!VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Priority must be one of: high, medium, low.",
      });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be one of: pending, completed.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO tasks (user_id, title, description, date, priority, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, title, description, date, priority, status]
    );

    const [newTaskRows] = await pool.query(
      "SELECT * FROM tasks WHERE id = ?",
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      data: newTaskRows[0],
    });
  } catch (error) {
    console.error("Create task error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating the task.",
    });
  }
}

// ----------------------------------------------------------
// PUT /api/tasks/:id
// ----------------------------------------------------------
async function updateTask(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, description, date, priority, status } = req.body;

    // Make sure the task exists and belongs to this user
    const [existingRows] = await pool.query(
      "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const existingTask = existingRows[0];

    if (priority && !VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Priority must be one of: high, medium, low.",
      });
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be one of: pending, completed.",
      });
    }

    // Fall back to existing values for any field that wasn't sent
    const updatedTask = {
      title: title ?? existingTask.title,
      description: description ?? existingTask.description,
      date: date ?? existingTask.date,
      priority: priority ?? existingTask.priority,
      status: status ?? existingTask.status,
    };

    await pool.query(
      `UPDATE tasks
       SET title = ?, description = ?, date = ?, priority = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [
        updatedTask.title,
        updatedTask.description,
        updatedTask.date,
        updatedTask.priority,
        updatedTask.status,
        id,
        userId,
      ]
    );

    const [updatedRows] = await pool.query(
      "SELECT * FROM tasks WHERE id = ?",
      [id]
    );

    return res.status(200).json({
      success: true,
      data: updatedRows[0],
    });
  } catch (error) {
    console.error("Update task error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating the task.",
    });
  }
}

// ----------------------------------------------------------
// DELETE /api/tasks/:id
// ----------------------------------------------------------
async function deleteTask(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [existingRows] = await pool.query(
      "SELECT id FROM tasks WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    await pool.query("DELETE FROM tasks WHERE id = ? AND user_id = ?", [
      id,
      userId,
    ]);

    return res.status(200).json({
      success: true,
      data: { id: Number(id) },
      message: "Task deleted successfully.",
    });
  } catch (error) {
    console.error("Delete task error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting the task.",
    });
  }
}
// ----------------------------------------------------------
// GET /api/tasks/pdf?date=YYYY-MM-DD
// ----------------------------------------------------------

async function downloadTasksPdf(req, res) {
  try {
    const userId = req.user.id;
    const { date } = req.query;

    let query = `
      SELECT title, description, date, priority, status
      FROM tasks
      WHERE user_id = ?
    `;

    const params = [userId];

    if (date) {
      query += " AND date = ?";
      params.push(date);
    }

    query += " ORDER BY date ASC, created_at ASC";

    const [tasks] = await pool.query(query, params);

    const PDFDocument = require("pdfkit");

    const doc = new PDFDocument({
      margin: 50,
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="todo-tasks-${date || "all"}.pdf"`
    );

    doc.pipe(res);

    doc.fontSize(20).text("To-Do List", {
      align: "center",
    });

    doc.moveDown();

    doc
      .fontSize(12)
      .text(`Date: ${date || "All Tasks"}`);

    doc.moveDown();

    if (tasks.length === 0) {
      doc.fontSize(13).text("No tasks found.");
    } else {
      tasks.forEach((task, index) => {
        doc.fontSize(14).text(`${index + 1}. ${task.title}`);

        if (task.description) {
          doc.fontSize(11).text(
            `Description: ${task.description}`
          );
        }

        doc.fontSize(11).text(
          `Priority: ${task.priority} | Status: ${task.status}`
        );

        doc.moveDown();
      });
    }

    doc.end();
  } catch (error) {
    console.error("PDF error:", error.message);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Something went wrong while generating the PDF.",
      });
    }
  }
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  downloadTasksPdf,
};
