require("dotenv").config();
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const todoRouter = require("./routers/todoRouter");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/nuna-todo-app";
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5000";
const ALLOWED_ORIGINS = [
  FRONTEND_ORIGIN,
  "https://new-rrr.vercel.app",
];

// JSON 바디 파싱
app.use(express.json());

// CORS 설정: 프론트엔드 도메인 허용
app.use(
  cors({
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  })
);

// 정적 파일(todo-app 폴더) 서빙
app.use(express.static(path.join(__dirname, "todo-app")));

// 루트('/')로 접근 시 todo-app의 index.html 반환
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "todo-app", "index.html"));
});

// 할 일 관련 라우터
app.use("/api/todos", todoRouter);

// MongoDB 연결 후 서버 시작
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("몽고DB 연결성공");

    app.listen(PORT, () => {
      console.log(`Todo 앱 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
    });
  })
  .catch((err) => {
    console.error("몽고DB 연결 실패:", err.message);
    process.exit(1);
  });

