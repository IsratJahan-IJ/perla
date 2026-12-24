const prisma = require("../prismaClient");

// ─── GET ALL TASKS ────────────────────────────────────────────────────────────
const getTasks = async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── CREATE TASK ──────────────────────────────────────────────────────────────
const createTask = async (req, res) => {
  try {
    const { taskText, deadline } = req.body;

    if (!taskText || taskText.trim() === "") {
      return res.status(400).json({ message: "Task text is required." });
    }

    const task = await prisma.task.create({
      data: {
        userId: req.userId,
        taskText: taskText.trim(),
        ...(deadline && { deadline }),
      },
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── UPDATE TASK ──────────────────────────────────────────────────────────────
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { taskText, isCompleted, highlightColor, deadline } = req.body;

    const task = await prisma.task.findUnique({ where: { id } });

    if (!task || task.userId !== req.userId) {
      return res.status(404).json({ message: "Task not found." });
    }

    const updated = await prisma.task.update({
      where: { id },
      data: {
        ...(taskText !== undefined && { taskText }),
        ...(isCompleted !== undefined && { isCompleted }),
        ...(highlightColor !== undefined && { highlightColor }),
        ...(deadline !== undefined && { deadline }),
      },
    });

    res.status(200).json(updated);
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── DELETE TASK ──────────────────────────────────────────────────────────────
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({ where: { id } });

    if (!task || task.userId !== req.userId) {
      return res.status(404).json({ message: "Task not found." });
    }

    await prisma.task.delete({ where: { id } });

    res.status(200).json({ message: "Task deleted." });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
