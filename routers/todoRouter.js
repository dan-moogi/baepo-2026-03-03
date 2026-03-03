const express = require("express");
const Todo = require("../models/Todo");

const router = express.Router();

// 할 일 생성 라우터: POST /api/todos
router.post("/", async (req, res) => {
  try {
    const { text, priority, dueDate } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "text는 필수 값입니다." });
    }

    const todo = new Todo({
      text: text.trim(),
      priority: priority || "normal",
      dueDate: dueDate ? new Date(dueDate) : undefined,
    });

    const saved = await todo.save();
    return res.status(201).json(saved);
  } catch (err) {
    console.error("할 일 생성 실패:", err);
    return res
      .status(500)
      .json({ message: "서버 오류로 할 일을 생성하지 못했습니다." });
  }
});

// 할 일 전체 조회 라우터: GET /api/todos
// 최신 생성 순(createdAt 내림차순)으로 정렬
router.get("/", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    return res.json(todos);
  } catch (err) {
    console.error("할 일 조회 실패:", err);
    return res
      .status(500)
      .json({ message: "서버 오류로 할 일을 조회하지 못했습니다." });
  }
});

// 할 일 수정 라우터: PATCH /api/todos/:id
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { text, completed, priority, dueDate } = req.body;

    const update = {};

    if (typeof text === "string") {
      if (!text.trim()) {
        return res
          .status(400)
          .json({ message: "text가 비어 있을 수는 없습니다." });
      }
      update.text = text.trim();
    }

    if (typeof completed === "boolean") {
      update.completed = completed;
    }

    if (typeof priority === "string") {
      update.priority = priority;
    }

    if (typeof dueDate !== "undefined") {
      update.dueDate = dueDate ? new Date(dueDate) : undefined;
    }

    const updated = await Todo.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "해당 ID의 할 일을 찾을 수 없습니다." });
    }

    return res.json(updated);
  } catch (err) {
    console.error("할 일 수정 실패:", err);
    return res
      .status(500)
      .json({ message: "서버 오류로 할 일을 수정하지 못했습니다." });
  }
});

// 할 일 삭제 라우터: DELETE /api/todos/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Todo.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "해당 ID의 할 일을 찾을 수 없습니다." });
    }

    return res.json({ message: "할 일이 삭제되었습니다.", id });
  } catch (err) {
    console.error("할 일 삭제 실패:", err);
    return res
      .status(500)
      .json({ message: "서버 오류로 할 일을 삭제하지 못했습니다." });
  }
});

module.exports = router;

