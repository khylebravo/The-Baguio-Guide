(() => {
  "use strict";

  const form = document.getElementById("admin-login-form");
  const email = document.getElementById("admin-email");
  const password = document.getElementById("admin-password");
  const message = document.getElementById("admin-login-message");
  const submit = document.getElementById("admin-login-submit");
  const toggle = document.getElementById("toggle-password");
  const sessionKey = "tbg-admin-session";

  function showMessage(text) {
    message.textContent = text;
  }

  toggle.addEventListener("click", () => {
    const show = password.type === "password";
    password.type = show ? "text" : "password";
    toggle.textContent = show ? "Hide" : "Show";
    toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
    toggle.setAttribute("aria-pressed", String(show));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showMessage("");

    const cleanEmail = email.value.trim();
    if (!cleanEmail || !email.checkValidity()) {
      showMessage("Enter a valid email address.");
      email.focus();
      return;
    }

    if (password.value.length < 6) {
      showMessage("Password must be at least 6 characters.");
      password.focus();
      return;
    }

    const session = JSON.stringify({
      email: cleanEmail,
      authenticated: true,
      createdAt: Date.now(),
    });

    sessionStorage.setItem(sessionKey, session);
    localStorage.removeItem(sessionKey);

    submit.disabled = true;
    submit.textContent = "Logging in…";
    window.setTimeout(() => {
      window.location.replace("admin.html");
    }, 180);
  });

  email.focus();
})();
