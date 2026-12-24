const API = "http://localhost:3000/api";
const token = localStorage.getItem("perla_token");

if (!token) window.location.href = "login.html";

let editingId = null;

const COLORS = [
  { name: "pink", hex: "#FFD6E0" },
  { name: "yellow", hex: "#FFF4A3" },
  { name: "green", hex: "#C8F7C5" },
  { name: "blue", hex: "#C8EEF9" },
  { name: "lavender", hex: "#E8DAFF" },
];

// ─── Format Date ──────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Format Deadline ──────────────────────────────────────────────────────────
function formatDeadline(dateStr) {
  if (!dateStr) return '<span class="deadline-cell">—</span>';

  const deadline = new Date(dateStr);
  const now = new Date();
  const diff = deadline - now;
  const hours = diff / (1000 * 60 * 60);

  let cssClass = "ok";
  if (diff < 0) cssClass = "overdue";
  else if (hours < 24) cssClass = "soon";

  return `<span class="deadline-cell ${cssClass}">${formatDate(dateStr)}</span>`;
}

// ─── Show Message ─────────────────────────────────────────────────────────────
function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `message ${type}`;
  setTimeout(() => {
    box.className = "message hidden";
  }, 3000);
}

// ─── Load Tasks ───────────────────────────────────────────────────────────────
async function loadTasks() {
  try {
    const response = await fetch(`${API}/tasks`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) {
      localStorage.clear();
      window.location.href = "login.html";
      return;
    }

    const tasks = await response.json();
    renderTasks(tasks);
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Render Tasks ─────────────────────────────────────────────────────────────
function renderTasks(tasks) {
  const tbody = document.getElementById("taskTableBody");

  if (tasks.length === 0) {
    tbody.innerHTML = `
      <tr id="emptyRow">
        <td colspan="6" class="empty-state">
          No tasks yet. Add your first task! 📋
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = tasks
    .map(
      (task) => `
    <tr id="row-${task.id}"
      class="${task.isCompleted ? "row-completed" : ""}"
      style="${task.highlightColor ? `background: ${task.highlightColor};` : ""}">

      <td>
        <div
          class="check-box ${task.isCompleted ? "checked" : ""}"
          onclick="toggleComplete('${task.id}', ${task.isCompleted})"
          title="${task.isCompleted ? "Mark as pending" : "Mark as done"}"
        >✦</div>
      </td>

      <td class="date-cell">${formatDate(task.createdAt)}</td>

      <td class="task-text">${escapeHtml(task.taskText)}</td>

      <td>${formatDeadline(task.deadline)}</td>

      <td>
        <div class="highlight-picker">
          ${COLORS.map(
            (c) => `
            <div
              class="color-dot ${task.highlightColor === c.hex ? "active" : ""}"
              style="background: ${c.hex};"
              onclick="setHighlight('${task.id}', '${c.hex}')"
              title="${c.name}"
            ></div>
          `,
          ).join("")}
          <div
            class="color-dot clear"
            onclick="setHighlight('${task.id}', null)"
            title="Clear"
          >✕</div>
        </div>
      </td>

      <td>
        <div class="action-btns">
          <button class="btn-edit" onclick="openEditModal('${task.id}', \`${escapeHtml(task.taskText)}\`, '${task.deadline || ""}')">
            Edit
          </button>
          <button class="btn-delete" onclick="deleteTask('${task.id}')">
            Delete
          </button>
        </div>
      </td>

    </tr>
  `,
    )
    .join("");
}

// ─── Escape HTML ──────────────────────────────────────────────────────────────
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ─── Toggle Complete ──────────────────────────────────────────────────────────
async function toggleComplete(id, currentStatus) {
  try {
    await fetch(`${API}/tasks/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isCompleted: !currentStatus }),
    });
    loadTasks();
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Set Highlight ────────────────────────────────────────────────────────────
async function setHighlight(id, color) {
  try {
    await fetch(`${API}/tasks/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ highlightColor: color }),
    });
    loadTasks();
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Modal Controls ───────────────────────────────────────────────────────────
function openAddModal() {
  editingId = null;
  document.getElementById("modalTitle").textContent = "Add a Task";
  document.getElementById("taskInput").value = "";
  document.getElementById("deadlineInput").value = "";
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function openEditModal(id, text, deadline) {
  editingId = id;
  document.getElementById("modalTitle").textContent = "Edit Task";
  document.getElementById("taskInput").value = text;
  document.getElementById("deadlineInput").value = deadline
    ? new Date(deadline).toISOString().slice(0, 16)
    : "";
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
  editingId = null;
}

// ─── Save Task (Add or Edit) ──────────────────────────────────────────────────
async function saveTask() {
  const taskText = document.getElementById("taskInput").value.trim();
  const deadline = document.getElementById("deadlineInput").value;

  if (!taskText) {
    showMessage("Please write your task first.", "error");
    return;
  }

  try {
    if (editingId) {
      await fetch(`${API}/tasks/${editingId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskText,
          deadline: deadline || null,
        }),
      });
      showMessage("Task updated! ✦", "success");
    } else {
      await fetch(`${API}/tasks`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskText,
          deadline: deadline || null,
        }),
      });
      showMessage("Task added! 📋", "success");
    }

    closeModal();
    loadTasks();
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Delete Task ──────────────────────────────────────────────────────────────
async function deleteTask(id) {
  if (!confirm("Are you sure you want to delete this task?")) return;

  try {
    await fetch(`${API}/tasks/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    showMessage("Task deleted.", "success");
    loadTasks();
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

// ─── Close modal on overlay click ─────────────────────────────────────────────
document.getElementById("modalOverlay").addEventListener("click", (e) => {
  if (e.target === document.getElementById("modalOverlay")) closeModal();
});

// ─── Init ─────────────────────────────────────────────────────────────────────
loadTasks();
