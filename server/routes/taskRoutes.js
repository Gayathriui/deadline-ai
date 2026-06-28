const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { createTask, getTasks, updateTask, deleteTask } = require("../controllers/taskController");
const { analyzeTask } = require("../controllers/aiController");

router.use(protect);

router.post("/", createTask);
router.get("/", getTasks);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);
router.post("/:id/analyze", analyzeTask);

module.exports = router;