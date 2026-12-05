if (Auth.current()) window.location.replace("dashboard.html");

const $ = (sel) => document.querySelector(sel);


function showTab(name) {
  ["login", "register"].forEach((t) => {
    $(`#tab-${t}`).setAttribute("aria-selected", t === name);
    $(`#panel-${t}`).hidden = t !== name;
  });
  $(name === "login" ? "#loginUser" : "#regName").focus();
}
$("#tab-login").addEventListener("click", () => showTab("login"));
$("#tab-register").addEventListener("click", () => showTab("register"));


function clearErrors(form) {
  form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
}
function fieldError(form, field, message) {
  const input = form.querySelector(`[name="${field}"]`);
  input.classList.add("is-invalid");
  input.nextElementSibling.textContent = message;
  input.focus();
}
function showAlert(message, type = "error") {
  const box = $("#loginAlert");
  box.textContent = message;
  box.classList.toggle("success", type === "success");
  box.classList.remove("d-none", "shake");
  void box.offsetWidth;                // restart the shake animation
  if (type === "error") box.classList.add("shake");
}


$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  clearErrors(form);
  const result = Auth.login(form.username.value, form.password.value);
  if (result.ok) {
    window.location.href = "dashboard.html";
  } else {
    const missing = result.message.startsWith("Enter");
    showAlert(missing ? "Some details are missing." : "We couldn’t sign you in. Check the highlighted field.");
    fieldError(form, result.field, result.message);
  }
});


$("#togglePass").addEventListener("click", (e) => {
  const input = $("#loginPass");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  e.target.textContent = show ? "Hide" : "Show";
});


$("#registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form));
  const result = Auth.register(data);
  if (!result.ok) return fieldError(form, result.field, result.message);

  form.reset();
  showTab("login");
  $("#loginUser").value = data.username.trim().toLowerCase();
  $("#loginPass").focus();
  showAlert("Account created. Sign in with your new password.", "success");
});

/* Message when redirected here from a protected page */
if (new URLSearchParams(location.search).get("signin") === "required") {
  showAlert("Sign in to view that page.");
}


function syncThemeToggle() {
  const dark = Theme.current() === "dark";
  const btn = $("#themeToggle");
  const label = dark ? "Switch to day mode" : "Switch to night mode";
  btn.setAttribute("aria-label", label);
  btn.title = label;
  btn.querySelector("i").className = `bi ${dark ? "bi-sun" : "bi-moon-stars"}`;
}
$("#themeToggle").addEventListener("click", () => Theme.toggle());
document.addEventListener("themechange", syncThemeToggle);
syncThemeToggle();
