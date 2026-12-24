const API = "http://localhost:3000/api";
const token = localStorage.getItem("perla_token");

// ─── Redirect if not logged in ────────────────────────────────────────────
if (!token) {
  window.location.href = "login.html";
}

// ─── Show Message ─────────────────────────────────────────────────────────
function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `message ${type}`;
  setTimeout(() => {
    box.className = "message hidden";
  }, 3000);
}

// ─── Load Profile ─────────────────────────────────────────────────────────
async function loadProfile() {
  try {
    const response = await fetch(`${API}/user/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) {
      localStorage.clear();
      window.location.href = "login.html";
      return;
    }

    const data = await response.json();
    const { user, stats } = data;

    // Update user info
    document.getElementById("displayName").textContent =
      `${user.firstName} ${user.lastName}`;
    document.getElementById("displayUsername").textContent =
      `@${user.username}`;
    document.getElementById("displayBio").textContent =
      user.bio || "No bio yet. Click 'Edit Bio' to add one.";

    // Update avatar
    if (user.profilePicture) {
      document.getElementById("avatarImg").src =
        `http://localhost:3000${user.profilePicture}`;
    }

    // Update background
    if (user.backgroundPicture) {
      document.getElementById("profileBg").style.backgroundImage =
        `url(http://localhost:3000${user.backgroundPicture})`;
    }

    // Update stats
    document.getElementById("totalWishes").textContent = stats.totalWishes;
    document.getElementById("doneWishes").textContent = stats.doneWishes;
    document.getElementById("pendingWishes").textContent = stats.pendingWishes;
    document.getElementById("totalTasks").textContent = stats.totalTasks;
    document.getElementById("doneTasks").textContent = stats.doneTasks;
    document.getElementById("pendingTasks").textContent = stats.pendingTasks;

    // Save user to localStorage for quick access
    localStorage.setItem("perla_user", JSON.stringify(user));
  } catch (error) {
    console.error("Load profile error:", error);
  }
}

// ─── Upload Profile Picture ───────────────────────────────────────────────
async function uploadProfilePicture(input) {
  const file = input.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("profilePicture", file);

  try {
    const response = await fetch(`${API}/user/profile-picture`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      document.getElementById("avatarImg").src =
        `http://localhost:3000${data.profilePicture}`;
      showMessage("Profile picture updated!", "success");
    } else {
      showMessage(data.message || "Upload failed.", "error");
    }
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Upload Background Picture ────────────────────────────────────────────
async function uploadBackground(input) {
  const file = input.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("backgroundPicture", file);

  try {
    const response = await fetch(`${API}/user/background-picture`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      document.getElementById("profileBg").style.backgroundImage =
        `url(http://localhost:3000${data.backgroundPicture})`;
      showMessage("Background updated!", "success");
    } else {
      showMessage(data.message || "Upload failed.", "error");
    }
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Bio Edit ─────────────────────────────────────────────────────────────
function toggleBioEdit() {
  const box = document.getElementById("bioEditBox");
  const currentBio = document.getElementById("displayBio").textContent;
  document.getElementById("bioInput").value =
    currentBio === "No bio yet. Click 'Edit Bio' to add one." ? "" : currentBio;
  box.classList.toggle("hidden");
}

function cancelBioEdit() {
  document.getElementById("bioEditBox").classList.add("hidden");
}

async function saveBio() {
  const bio = document.getElementById("bioInput").value.trim();

  try {
    const response = await fetch(`${API}/user/profile`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bio }),
    });

    const data = await response.json();

    if (response.ok) {
      document.getElementById("displayBio").textContent =
        bio || "No bio yet. Click 'Edit Bio' to add one.";
      document.getElementById("bioEditBox").classList.add("hidden");
      showMessage("Bio updated!", "success");
    } else {
      showMessage(data.message || "Update failed.", "error");
    }
  } catch (error) {
    showMessage("Cannot connect to server.", "error");
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

// ─── Init ─────────────────────────────────────────────────────────────────
loadProfile();
