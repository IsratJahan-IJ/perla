const API = "http://localhost:3000/api";
const token = localStorage.getItem("perla_token");

if (!token) window.location.href = "login.html";

// ─── Show Message ─────────────────────────────────────────────────────────────
function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `message ${type}`;
  setTimeout(() => {
    box.className = "message hidden";
  }, 3500);
}

// ─── Theme ────────────────────────────────────────────────────────────────────
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("perla_theme", theme);

  document
    .getElementById("lightBtn")
    .classList.toggle("active", theme === "light");
  document
    .getElementById("darkBtn")
    .classList.toggle("active", theme === "dark");
}

// Load saved theme on page load
const savedTheme = localStorage.getItem("perla_theme") || "light";
setTheme(savedTheme);

// ─── Change Username ──────────────────────────────────────────────────────────
async function changeUsername() {
  const username = document.getElementById("newUsername").value.trim();

  if (!username) {
    showMessage("Please enter a new username.", "error");
    return;
  }

  try {
    const response = await fetch(`${API}/user/profile`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username }),
    });

    const data = await response.json();

    if (response.ok) {
      showMessage("Username updated successfully! ✦", "success");
      document.getElementById("newUsername").value = "";

      // Update stored user data
      const user = JSON.parse(localStorage.getItem("perla_user") || "{}");
      user.username = data.user.username;
      localStorage.setItem("perla_user", JSON.stringify(user));
    } else {
      showMessage(data.message || "Update failed.", "error");
    }
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Change Password ──────────────────────────────────────────────────────────
async function changePassword() {
  const currentPassword = document.getElementById("currentPassword").value;
  const newPassword = document.getElementById("newPassword").value;
  const confirmNewPassword =
    document.getElementById("confirmNewPassword").value;

  if (!currentPassword || !newPassword || !confirmNewPassword) {
    showMessage("Please fill in all password fields.", "error");
    return;
  }

  if (newPassword !== confirmNewPassword) {
    showMessage("New passwords do not match.", "error");
    return;
  }

  if (newPassword.length < 6) {
    showMessage("New password must be at least 6 characters.", "error");
    return;
  }

  try {
    const response = await fetch(`${API}/user/change-password`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    const data = await response.json();

    if (response.ok) {
      showMessage("Password changed successfully! ✦", "success");
      document.getElementById("currentPassword").value = "";
      document.getElementById("newPassword").value = "";
      document.getElementById("confirmNewPassword").value = "";
    } else {
      showMessage(data.message || "Password change failed.", "error");
    }
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Download Data ────────────────────────────────────────────────────────────
async function downloadData() {
  try {
    const [profileRes, wishesRes, tasksRes] = await Promise.all([
      fetch(`${API}/user/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch(`${API}/wishes`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch(`${API}/tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    const profileData = await profileRes.json();
    const wishes = await wishesRes.json();
    const tasks = await tasksRes.json();

    const exportData = {
      exportedAt: new Date().toISOString(),
      user: profileData.user,
      stats: profileData.stats,
      wishes,
      tasks,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `perla-data-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);

    showMessage("Data downloaded successfully! ✦", "success");
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Delete Account ───────────────────────────────────────────────────────────
async function confirmDeleteAccount() {
  const confirmed = confirm(
    "Are you absolutely sure?\n\nThis will permanently delete your account, all your wishes, and all your tasks.\n\nThis action CANNOT be undone.",
  );

  if (!confirmed) return;

  const doubleConfirm = confirm(
    "Last chance — are you sure you want to delete your Perla account forever?",
  );

  if (!doubleConfirm) return;

  try {
    const response = await fetch(`${API}/user/delete-account`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      localStorage.clear();
      alert("Your account has been deleted. Goodbye 🌊");
      window.location.href = "register.html";
    } else {
      const data = await response.json();
      showMessage(data.message || "Deletion failed.", "error");
    }
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}
