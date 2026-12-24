const API = "http://localhost:3000/api/auth";

function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `message ${type}`;
}

async function register() {
  const btn = document.getElementById("registerBtn");

  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const gender = document.getElementById("gender").value;
  const dateOfBirth = document.getElementById("dateOfBirth").value;
  const email = document.getElementById("email").value.trim();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  // Basic frontend validation
  if (
    !firstName ||
    !lastName ||
    !gender ||
    !dateOfBirth ||
    !email ||
    !username ||
    !password ||
    !confirmPassword
  ) {
    showMessage("Please fill in all fields.", "error");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Passwords do not match.", "error");
    return;
  }

  if (password.length < 6) {
    showMessage("Password must be at least 6 characters.", "error");
    return;
  }

  // Disable button while request is in progress
  btn.disabled = true;
  btn.textContent = "Creating account...";

  try {
    const response = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        gender,
        dateOfBirth,
        email,
        username,
        password,
        confirmPassword,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      // Show success message
      showMessage(
        "🌊 Welcome to Perla! Account created successfully.",
        "success",
      );

      // Keep button disabled so user cannot click again
      btn.textContent = "Redirecting...";

      // Wait 4 seconds then redirect
      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);

      // Stop here — do not run finally reset
      return;
    } else {
      showMessage(data.message || "Registration failed.", "error");
      btn.disabled = false;
      btn.textContent = "Create Account";
    }
  } catch (error) {
    showMessage("Cannot connect to server. Make sure it is running.", "error");
    btn.disabled = false;
    btn.textContent = "Create Account";
  }
}
