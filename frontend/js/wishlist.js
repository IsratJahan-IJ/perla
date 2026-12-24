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

// ─── Show Message ─────────────────────────────────────────────────────────────
function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `message ${type}`;
  setTimeout(() => {
    box.className = "message hidden";
  }, 3000);
}

// ─── Load Wishes ──────────────────────────────────────────────────────────────
async function loadWishes() {
  try {
    const response = await fetch(`${API}/wishes`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) {
      localStorage.clear();
      window.location.href = "login.html";
      return;
    }

    const wishes = await response.json();
    renderWishes(wishes);
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Render Wishes ────────────────────────────────────────────────────────────
function renderWishes(wishes) {
  const tbody = document.getElementById("wishTableBody");

  if (wishes.length === 0) {
    tbody.innerHTML = `
      <tr id="emptyRow">
        <td colspan="5" class="empty-state">
          No wishes yet. Add your first wish! 🌊
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = wishes
    .map(
      (wish) => `
    <tr id="row-${wish.id}"
      class="${wish.isCompleted ? "row-completed" : ""}"
      style="${wish.highlightColor ? `background: ${wish.highlightColor};` : ""}">

      <td>
        <div
          class="check-box ${wish.isCompleted ? "checked" : ""}"
          onclick="toggleComplete('${wish.id}', ${wish.isCompleted})"
          title="${wish.isCompleted ? "Mark as pending" : "Mark as done"}"
        >✦</div>
      </td>

      <td class="date-cell">${formatDate(wish.createdAt)}</td>

      <td class="wish-text">${escapeHtml(wish.wishText)}</td>

      <td>
        <div class="highlight-picker">
          ${COLORS.map(
            (c) => `
            <div
              class="color-dot ${wish.highlightColor === c.hex ? "active" : ""}"
              style="background: ${c.hex};"
              onclick="setHighlight('${wish.id}', '${c.hex}')"
              title="${c.name}"
            ></div>
          `,
          ).join("")}
          <div
            class="color-dot clear"
            onclick="setHighlight('${wish.id}', null)"
            title="Clear"
          >✕</div>
        </div>
      </td>

      <td>
        <div class="action-btns">
          <button class="btn-edit" onclick="openEditModal('${wish.id}', \`${escapeHtml(wish.wishText)}\`)">
            Edit
          </button>
          <button class="btn-delete" onclick="deleteWish('${wish.id}')">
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
    await fetch(`${API}/wishes/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isCompleted: !currentStatus }),
    });
    loadWishes();
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Set Highlight ────────────────────────────────────────────────────────────
async function setHighlight(id, color) {
  try {
    await fetch(`${API}/wishes/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ highlightColor: color }),
    });
    loadWishes();
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Modal Controls ───────────────────────────────────────────────────────────
function openAddModal() {
  editingId = null;
  document.getElementById("modalTitle").textContent = "Add a Wish";
  document.getElementById("wishInput").value = "";
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function openEditModal(id, text) {
  editingId = id;
  document.getElementById("modalTitle").textContent = "Edit Wish";
  document.getElementById("wishInput").value = text;
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
  editingId = null;
}

// ─── Save Wish (Add or Edit) ──────────────────────────────────────────────────
async function saveWish() {
  const wishText = document.getElementById("wishInput").value.trim();

  if (!wishText) {
    showMessage("Please write your wish first.", "error");
    return;
  }

  try {
    if (editingId) {
      // Edit existing wish
      await fetch(`${API}/wishes/${editingId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ wishText }),
      });
      showMessage("Wish updated! ✦", "success");
    } else {
      // Create new wish
      await fetch(`${API}/wishes`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ wishText }),
      });
      showMessage("Wish added! 🌊", "success");
    }

    closeModal();
    loadWishes();
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Delete Wish ──────────────────────────────────────────────────────────────
async function deleteWish(id) {
  if (!confirm("Are you sure you want to delete this wish?")) return;

  try {
    await fetch(`${API}/wishes/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    showMessage("Wish deleted.", "success");
    loadWishes();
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
loadWishes();
