const todoInput = document.getElementById("todoInput");
const addBtn = document.getElementById("addBtn");
const todoListEl = document.getElementById("todoList");
const emptyTextEl = document.getElementById("emptyText");
const countTextEl = document.getElementById("countText");
const dateTextEl = document.getElementById("dateText");
const filterButtons = document.querySelectorAll(".filter-btn");

let todos = [];
let currentFilter = "all";
let editingId = null;

// 백엔드 기본 주소
// - 로컬 개발: Node 서버와 동일 오리진 (http://localhost:5000)
// - 배포(예: Vercel https://new-rrr.vercel.app): 공개 백엔드 URL 사용
const API_BASE =
  window.location.origin === "https://new-rrr.vercel.app"
    ? "https://nuna-todo-backend-2026-03-03.herokuapp.com/api/todos"
    : "/api/todos";

function formatToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const dow = days[now.getDay()];
  return `${y}. ${m}. ${d}. (${dow})`;
}

dateTextEl.textContent = formatToday();

function updateEmptyState() {
  if (todos.length === 0) {
    emptyTextEl.style.display = "block";
  } else {
    emptyTextEl.style.display = "none";
  }
}

function updateCount() {
  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeCount;
  countTextEl.textContent = `총 ${todos.length}개 · 진행중 ${activeCount}개 · 완료 ${completedCount}개`;
}

function renderTodos() {
  todoListEl.innerHTML = "";

  let filtered = todos;
  if (currentFilter === "active") {
    filtered = todos.filter((t) => !t.completed);
  } else if (currentFilter === "completed") {
    filtered = todos.filter((t) => t.completed);
  }

  filtered.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.id = todo.id;

    const left = document.createElement("div");
    left.className = "todo-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    left.appendChild(checkbox);

    if (editingId === todo.id) {
      const input = document.createElement("input");
      input.type = "text";
      input.value = todo.text;
      input.className = "todo-edit-input";
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          saveEdit(todo.id, input.value.trim());
        } else if (e.key === "Escape") {
          cancelEdit();
        }
      });
      setTimeout(() => input.focus(), 0);
      left.appendChild(input);
    } else {
      const span = document.createElement("span");
      span.className = "todo-text" + (todo.completed ? " completed" : "");
      span.textContent = todo.text;
      left.appendChild(span);
    }

    const actions = document.createElement("div");
    actions.className = "todo-actions";

    if (editingId === todo.id) {
      const saveBtn = document.createElement("button");
      saveBtn.textContent = "저장";
      saveBtn.className = "btn-icon btn-save";
      saveBtn.addEventListener("click", () => {
        const value = li.querySelector(".todo-edit-input").value.trim();
        saveEdit(todo.id, value);
      });

      const cancelBtn = document.createElement("button");
      cancelBtn.textContent = "취소";
      cancelBtn.className = "btn-icon btn-cancel";
      cancelBtn.addEventListener("click", cancelEdit);

      actions.appendChild(saveBtn);
      actions.appendChild(cancelBtn);
    } else {
      const editBtn = document.createElement("button");
      editBtn.textContent = "수정";
      editBtn.className = "btn-icon btn-edit";
      editBtn.addEventListener("click", () => startEdit(todo.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "삭제";
      deleteBtn.className = "btn-icon btn-delete";
      deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
    }

    li.appendChild(left);
    li.appendChild(actions);
    todoListEl.appendChild(li);
  });

  updateEmptyState();
  updateCount();
}

// 서버에서 받아온 Todo를 프론트용 형태로 변환
function normalizeTodo(apiTodo) {
  return {
    id: apiTodo._id,
    text: apiTodo.text,
    completed: apiTodo.completed,
    priority: apiTodo.priority,
    dueDate: apiTodo.dueDate,
  };
}

// 전체 할 일 조회
async function loadTodos() {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) {
      throw new Error("할 일 목록을 불러오지 못했습니다.");
    }
    const data = await res.json();
    todos = data.map(normalizeTodo);
    renderTodos();
  } catch (err) {
    console.error(err);
  }
}

// 할 일 추가
async function addTodo(text) {
  if (!text) return;

  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      throw new Error("할 일을 추가하지 못했습니다.");
    }

    const saved = await res.json();
    const todo = normalizeTodo(saved);

    todos.unshift(todo);
    todoInput.value = "";
    addBtn.disabled = true;
    renderTodos();
  } catch (err) {
    console.error(err);
  }
}

// 완료 여부 토글
async function toggleTodo(id) {
  const target = todos.find((t) => t.id === id);
  if (!target) return;

  const nextCompleted = !target.completed;

  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ completed: nextCompleted }),
    });

    if (!res.ok) {
      throw new Error("할 일을 수정하지 못했습니다.");
    }

    const updated = normalizeTodo(await res.json());

    todos = todos.map((t) => (t.id === id ? updated : t));
    renderTodos();
  } catch (err) {
    console.error(err);
  }
}

// 할 일 삭제
async function deleteTodo(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error("할 일을 삭제하지 못했습니다.");
    }

    todos = todos.filter((t) => t.id !== id);
    if (editingId === id) editingId = null;
    renderTodos();
  } catch (err) {
    console.error(err);
  }
}

function startEdit(id) {
  editingId = id;
  renderTodos();
}

// 텍스트 수정
async function saveEdit(id, newText) {
  if (!newText) {
    editingId = null;
    renderTodos();
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: newText }),
    });

    if (!res.ok) {
      throw new Error("할 일을 수정하지 못했습니다.");
    }

    const updated = normalizeTodo(await res.json());

    todos = todos.map((t) => (t.id === id ? updated : t));
    editingId = null;
    renderTodos();
  } catch (err) {
    console.error(err);
  }
}

function cancelEdit() {
  editingId = null;
  renderTodos();
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
  renderTodos();
}

todoInput.addEventListener("input", (e) => {
  const value = e.target.value.trim();
  addBtn.disabled = value.length === 0;
});

todoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const value = todoInput.value.trim();
    addTodo(value);
  }
});

addBtn.addEventListener("click", () => {
  const value = todoInput.value.trim();
  addTodo(value);
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setFilter(btn.dataset.filter);
  });
});

// 초기 로드 시 서버에서 목록 불러오기
loadTodos();
