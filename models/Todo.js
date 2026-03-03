const mongoose = require("mongoose");

// 할 일(Todo) 스키마 정의
const todoSchema = new mongoose.Schema(
  {
    // 할 일 내용
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 200,
    },
    // 완료 여부
    completed: {
      type: Boolean,
      default: false,
    },
    // 중요도 (옵션) : low, normal, high
    priority: {
      type: String,
      enum: ["low", "normal", "high"],
      default: "normal",
    },
    // 마감일 (옵션)
    dueDate: {
      type: Date,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt 자동 생성
  }
);

module.exports = mongoose.model("Todo", todoSchema);

