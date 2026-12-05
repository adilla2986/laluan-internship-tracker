const NAV_ITEMS = [
  { page: "dashboard",    href: "dashboard.html",    label: "Dashboard",    icon: "bi-signpost-split" },
  { page: "applications", href: "applications.html", label: "Applications", icon: "bi-envelope-paper" },
  { page: "companies",    href: "companies.html",    label: "Companies",    icon: "bi-buildings" },
  { page: "account",      href: "account.html",      label: "My account",   icon: "bi-person-circle" }
];

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const initialsOf = (name) => name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

const themeButton = (extra = "") => `
  <button class="btn btn-icon theme-toggle ${extra}" type="button" aria-label="Switch to night mode" title="Switch to night mode">
    <i class="bi bi-moon-stars"></i>
  </button>`;

function syncThemeButtons() {
  const dark = Theme.current() === "dark";
  document.querySelectorAll(".theme-toggle").forEach((b) => {
    const label = dark ? "Switch to day mode" : "Switch to night mode";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.querySelector("i").className = `bi ${dark ? "bi-sun" : "bi-moon-stars"}`;
  });
  const label = document.querySelector(".rail-mode span");
  if (label) label.textContent = dark ? "Night mode" : "Day mode";
}

function renderNav() {
  const host = document.getElementById("app-nav");
  if (!host) return;
  const current = document.body.dataset.page;
  const user = Auth.current() || { name: "Guest" };
  const profile = Auth.profile();

  const links = NAV_ITEMS.map((item) => `
    <li>
      <a class="rail-link ${item.page === current ? "active" : ""}" href="${item.href}"
        ${item.page === current ? 'aria-current="page"' : ""}>
        <i class="bi ${item.icon}" aria-hidden="true"></i><span>${item.label}</span>
      </a>
    </li>`).join("");

  host.innerHTML = `
    <!-- Mobile top bar: visible below 992px, opens the rail as an offcanvas -->
    <header class="topbar d-lg-none">
      <a class="brand" href="dashboard.html"><span class="brand-mark" aria-hidden="true"></span>Laluan</a>
      <div class="d-flex gap-1">
        ${themeButton()}
        <button class="btn btn-icon" type="button" data-bs-toggle="offcanvas" data-bs-target="#rail"
                aria-controls="rail" aria-label="Open menu"><i class="bi bi-list"></i></button>
      </div>
    </header>

    <!-- Navigation rail: fixed on desktop, offcanvas on mobile (Bootstrap offcanvas-lg) -->
    <nav class="rail offcanvas-lg offcanvas-start" id="rail" tabindex="-1" aria-label="Main menu">
      <div class="rail-head">
        <a class="brand" href="dashboard.html"><span class="brand-mark" aria-hidden="true"></span>Laluan</a>
        <button type="button" class="btn-close btn-close-white d-lg-none" data-bs-dismiss="offcanvas"
                data-bs-target="#rail" aria-label="Close menu"></button>
      </div>
      <p class="rail-sub">Industrial training tracker</p>
      <ul class="rail-list list-unstyled">${links}</ul>

      <div class="rail-mode">
        <span>Day mode</span>
        ${themeButton()}
      </div>

      <div class="rail-user">
        <a class="avatar" href="account.html" aria-label="My account">${esc(initialsOf(user.name))}</a>
        <div class="flex-grow-1 min-w-0">
          <div class="rail-user-name text-truncate">${esc(user.name)}</div>
          <div class="rail-user-meta text-truncate">@${esc(user.username || "")}${profile.semester ? `, sem ${esc(profile.semester)}` : ""}</div>
        </div>
        <button class="btn btn-icon" id="signOut" type="button" title="Sign out" aria-label="Sign out">
          <i class="bi bi-box-arrow-right"></i>
        </button>
      </div>
    </nav>`;

  document.getElementById("signOut").addEventListener("click", () => Auth.logout());
}

function renderFooter() {
  const el = document.getElementById("app-footer");
  if (!el) return;
  el.innerHTML = `
    <footer class="site-footer">
      <div>
        <strong>Laluan</strong> helps final-year students keep every internship application in one place.
      </div>
      <nav aria-label="Footer">
        ${NAV_ITEMS.map((i) => `<a href="${i.href}">${i.label}</a>`).join("")}
      </nav>
      <div class="site-footer-meta">
        IMS566 individual project by Adila Humaira, ${new Date().getFullYear()}. Prototype: your data is saved in this browser only.
      </div>
    </footer>`;
}

function toast(message, icon = "bi-check-circle") {
  let box = document.getElementById("toastBox");
  if (!box) {
    box = document.createElement("div");
    box.id = "toastBox";
    box.className = "toast-container position-fixed bottom-0 end-0 p-3";
    document.body.appendChild(box);
  }
  const t = document.createElement("div");
  t.className = "toast laluan-toast";
  t.setAttribute("role", "status");
  t.innerHTML = `<div class="toast-body"><i class="bi ${icon}" aria-hidden="true"></i>${esc(message)}</div>`;
  box.appendChild(t);
  const bt = new bootstrap.Toast(t, { delay: 3000 });
  t.addEventListener("hidden.bs.toast", () => t.remove());
  bt.show();
}

function confirmDialog({ title, body, confirmLabel = "Confirm", danger = false }) {
  return new Promise((resolve) => {
    const wrap = document.createElement("div");
    wrap.className = "modal fade";
    wrap.tabIndex = -1;
    wrap.setAttribute("aria-labelledby", "confirmTitle");
    wrap.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h2 class="modal-title fs-5" id="confirmTitle">${esc(title)}</h2>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
          <div class="modal-body">${esc(body)}</div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-ink" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"}" data-ok>${esc(confirmLabel)}</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    const m = new bootstrap.Modal(wrap);
    let answer = false;
    wrap.querySelector("[data-ok]").addEventListener("click", () => { answer = true; m.hide(); });
    wrap.addEventListener("hidden.bs.modal", () => { wrap.remove(); resolve(answer); });
    m.show();
  });
}

function clearErrors(form) {
  form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
}
function fieldError(form, field, message) {
  const input = form.querySelector(`[name="${field}"]`);
  input.classList.add("is-invalid");
  const fb = input.parentElement.querySelector(".invalid-feedback");
  if (fb) fb.textContent = message;
  input.focus();
}

const fmtDate = (iso, opts = { day: "numeric", month: "short" }) =>
  new Date(iso).toLocaleDateString("en-MY", opts);
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

document.addEventListener("DOMContentLoaded", () => {
  renderNav();
  renderFooter();
  syncThemeButtons();
  document.addEventListener("click", (e) => { if (e.target.closest(".theme-toggle")) Theme.toggle(); });
  document.addEventListener("themechange", syncThemeButtons);
});
