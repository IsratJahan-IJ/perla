const API = "http://localhost:3000/api/auth";

// Show the email address on the page
const pendingEmail = localStorage.getItem("perla_pending_email");
if (!pendingEmail) {
  window.location.href = "register.html";
} else {
  document.getElementById("displayEmail").textContent = pendingEmail;
}

function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `message ${type}`;
}

async function verifyOTP() {
  const btn = document.getElementById("verifyBtn");
  const otpCode = document.getElementById("otpCode").value.trim();

  if (!otpCode || otpCode.length !== 6) {
    showMessage("Please enter the 6-digit code.", "error");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Verifying...";

  try {
    const response = await fetch(`${API}/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: pendingEmail,
        otpCode,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      showMessage("Email verified! Redirecting to login...", "success");

      // Clear the temporary email
      localStorage.removeItem("perla_pending_email");

      // Redirect to login after 2 seconds
      setTimeout(() => {
        window.location.href = "login.html";
      }, 2000);
    } else {
      showMessage(data.message || "Verification failed.", "error");
    }
  } catch (error) {
    showMessage("Cannot connect to server. Make sure it is running.", "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Verify Email";
  }
}
