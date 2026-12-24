const API = "http://localhost:3000/api/auth";

function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `message ${type}`;
}

async function login() {
  const btn = document.getElementById("loginBtn");

  const identifier = document.getElementById("identifier").value.trim();
  const password = document.getElementById("password").value;

  if (!identifier || !password) {
    showMessage("Please fill in all fields.", "error");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Signing in...";

  try {
    const response = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await response.json();

    if (response.ok) {
      // Save token and user info to localStorage
      localStorage.setItem("perla_token", data.token);
      localStorage.setItem("perla_user", JSON.stringify(data.user));

      showMessage("Login successful! Redirecting...", "success");

      // Redirect to profile page
      setTimeout(() => {
        window.location.href = "profile.html";
      }, 1500);
    } else {
      showMessage(data.message || "Login failed.", "error");
    }
  } catch (error) {
    showMessage("Cannot connect to server. Make sure it is running.", "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Sign In";
  }
}
