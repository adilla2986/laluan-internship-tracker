document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(location.search);
  const state = { q: "", status: params.get("status") || "All", sort: "applied", dir: -1 };

  const chips = document.getElementById("chips");
  const form = document.getElementById("appForm");
  const modal = new bootstrap.Modal(document.getElementById("appModal"));
  let editingId = null;


  function rows() {
    return DB.apps.map((a) => {
      const c = companyById(a.company);
      return { ...a, companyName: c.name, sector: c.sector, city: c.city, days: daysBetween(a.applied, TODAY) };
    });
  }

  function renderChips() {
    const all = rows();
    chips.innerHTML = [{ key: "All" }, ...STAGES].map((s) => {
      const n = s.key === "All" ? all.length : all.filter((r) => r.status === s.key).length;
      const dot = s.key === "All" ? "" : `<span class="dot" style="background:var(${s.var})"></span>`;
      return `<button type="button" class="chip" data-status="${s.key}" aria-pressed="${state.status === s.key}">${dot}${s.key} <span class="n">${n}</span></button>`;
    }).join("");
  }

  chips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    state.status = btn.dataset.status;
    chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === btn));
    history.replaceState(null, "", state.status === "All" ? "applications.html" : `?status=${state.status}`);
    render();
  });

  document.getElementById("q").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });

  document.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.sort;
      state.dir = state.sort === key ? -state.dir : (key === "role" ? 1 : -1);
      state.sort = key;
      document.querySelectorAll(".sort-btn").forEach((b) => {
        const active = b === btn;
        b.toggleAttribute("aria-sort", active);
        if (active) b.setAttribute("aria-sort", state.dir === 1 ? "ascending" : "descending");
        b.querySelector("i").className = `bi ${active ? (state.dir === 1 ? "bi-arrow-up" : "bi-arrow-down") : "bi-arrow-down-up"}`;
      });
      render();
    });
  });

  function render() {
    const all = rows();
    const list = all
      .filter((r) => state.status === "All" || r.status === state.status)
      .filter((r) => !state.q || `${r.role} ${r.companyName} ${r.sector} ${r.id}`.toLowerCase().includes(state.q))
      .sort((a, b) => {
        const v = { role: (x) => x.role.toLowerCase(), applied: (x) => x.applied, days: (x) => x.days }[state.sort];
        return v(a) < v(b) ? -state.dir : v(a) > v(b) ? state.dir : 0;
      });

    document.getElementById("resultCount").textContent = all.length
      ? `Showing ${list.length} of ${all.length} applications${state.status !== "All" ? ` at ${state.status} stage` : ""}.`
      : "";

    const body = document.getElementById("rows");

    // Brand-new account: invite them to add the first one
    if (!all.length) {
      body.innerHTML = `<tr class="empty"><td colspan="7">
          <div class="empty-mark" aria-hidden="true"><i class="bi bi-envelope-paper"></i></div>
          <h3 class="h5">No applications yet</h3>
          <p class="mx-auto" style="max-width:40ch">Add each internship you apply for. You can update its stage when the company replies.</p>
          <button class="btn btn-primary" type="button" data-add><i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Add your first application</button>
        </td></tr>`;
      return;
    }
    if (!list.length) {
      body.innerHTML = `<tr class="empty"><td colspan="7">
          No applications match these filters. <a href="#" data-reset>Clear the filters</a>.
        </td></tr>`;
      return;
    }

    body.innerHTML = list.map((r) => `
      <tr>
        <td data-col="id" class="cell-sub">${esc(r.id)}</td>
        <td>
          <div class="cell-role">${esc(r.role)}</div>
          <div class="cell-sub">${esc(r.companyName)}${r.city ? `, ${esc(r.city)}` : ""}</div>
        </td>
        <td data-col="sector" class="cell-sub">${esc(r.sector)}</td>
        <td data-col="applied">${fmtDate(r.applied, { day: "numeric", month: "short", year: "numeric" })}</td>
        <td data-col="days" class="cell-sub">${r.status === "Applied" ? `${r.days} day${r.days === 1 ? "" : "s"}` : "Replied"}</td>
        <td data-col="status"><span class="pill ${r.status}">${r.status}</span></td>
        <td data-col="actions">
          <div class="row-actions">
            <button class="btn btn-icon" type="button" data-edit="${esc(r.id)}" aria-label="Edit ${esc(r.role)}" title="Edit"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-icon" type="button" data-delete="${esc(r.id)}" aria-label="Delete ${esc(r.role)}" title="Delete"><i class="bi bi-trash3"></i></button>
          </div>
        </td>
      </tr>`).join("");
  }

  document.getElementById("rows").addEventListener("click", async (e) => {
    const t = e.target.closest("[data-edit],[data-delete],[data-add],[data-reset]");
    if (!t) return;
    if (t.dataset.add !== undefined) return openForm();
    if (t.dataset.reset !== undefined) {
      e.preventDefault();
      document.getElementById("q").value = ""; state.q = "";
      chips.querySelector('[data-status="All"]').click();
      return;
    }
    if (t.dataset.edit) return openForm(DB.apps.find((a) => a.id === t.dataset.edit));
    if (t.dataset.delete) {
      const app = DB.apps.find((a) => a.id === t.dataset.delete);
      const ok = await confirmDialog({
        title: "Delete this application?",
        body: `${app.role} at ${companyById(app.company).name} will be removed. This can’t be undone.`,
        confirmLabel: "Delete application", danger: true
      });
      if (!ok) return;
      DB.apps = DB.apps.filter((a) => a.id !== app.id);
      Store.save();
      renderChips(); render();
      toast("Application deleted", "bi-trash3");
    }
  });


  document.getElementById("fStatus").innerHTML = STAGES.map((s) => `<option>${s.key}</option>`).join("");
  document.getElementById("fCoSector").innerHTML = SECTORS.map((s) => `<option>${s}</option>`).join("");

  function fillCompanies(selected) {
    const opts = [...DB.companies].sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
    document.getElementById("fCompany").innerHTML =
      (DB.companies.length ? `<option value="">Choose a company</option>` : "") + opts + `<option value="__new">Add a new company</option>`;
    document.getElementById("fCompany").value = selected || (DB.companies.length ? "" : "__new");
    toggleNewCompany();
  }
  function toggleNewCompany() {
    document.getElementById("newCompany").hidden = document.getElementById("fCompany").value !== "__new";
  }
  document.getElementById("fCompany").addEventListener("change", toggleNewCompany);

  function openForm(app = null) {
    editingId = app ? app.id : null;
    form.reset();
    clearErrors(form);
    document.getElementById("appModalTitle").textContent = app ? "Edit application" : "Add application";
    document.getElementById("appSave").textContent = app ? "Save changes" : "Save application";
    fillCompanies(app ? app.company : "");
    form.elements.role.value = app ? app.role : "";
    form.elements.applied.value = app ? app.applied : todayISO();
    form.elements.applied.max = todayISO();
    form.elements.status.value = app ? app.status : "Applied";
    form.elements.nextWhat.value = app && app.next ? app.next.what : "";
    form.elements.nextWhen.value = app && app.next ? app.next.when : "";
    form.elements.notes.value = app ? app.notes || "" : "";
    modal.show();
  }
  document.getElementById("addApp").addEventListener("click", () => openForm());
  document.getElementById("appModal").addEventListener("shown.bs.modal", () => form.elements.company.focus());

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors(form);
    const f = Object.fromEntries(new FormData(form));
    const role = f.role.trim();
    const isNew = f.company === "__new";

    if (!f.company) return fieldError(form, "company", "Choose a company, or pick “Add a new company”.");
    if (!role) return fieldError(form, "role", "Enter the role you applied for.");
    if (isNew) {
      if (!f.coName.trim()) return fieldError(form, "coName", "Enter the company’s name.");
      if (DB.companies.some((c) => c.name.toLowerCase() === f.coName.trim().toLowerCase()))
        return fieldError(form, "coName", "This company is already in your list. Choose it from Company instead.");
      if (f.coAllowance && Number(f.coAllowance) < 0) return fieldError(form, "coAllowance", "Allowance can’t be negative.");
    }
    if (!f.applied) return fieldError(form, "applied", "Enter the date you applied.");
    if (f.applied > todayISO()) return fieldError(form, "applied", "The date applied can’t be in the future.");
    if (f.nextWhat.trim() && !f.nextWhen) return fieldError(form, "nextWhen", "Add the date and time for this step.");
    if (f.nextWhen && !f.nextWhat.trim()) return fieldError(form, "nextWhat", "Say what the next step is, e.g. First interview.");


    let companyId = f.company;
    if (isNew) {
      companyId = Store.nextCompanyId();
      DB.companies.push({
        id: companyId, name: f.coName.trim(), sector: f.coSector, city: f.coCity.trim(),
        allowance: Number(f.coAllowance) || 0, slots: null, mode: "", closes: "", tags: []
      });
    }

    const record = {
      company: companyId, role, applied: f.applied, status: f.status,
      next: f.nextWhat.trim() ? { what: f.nextWhat.trim(), when: f.nextWhen } : undefined,
      notes: f.notes.trim()
    };

    if (editingId) {
      Object.assign(DB.apps.find((a) => a.id === editingId), record);
    } else {
      DB.apps.push({ id: Store.nextAppId(), ...record });
    }
    Store.save();
    modal.hide();
    renderChips(); render();
    toast(editingId ? "Changes saved" : "Application added");
  });

  renderChips();
  render();
  if (params.get("new") === "1") {
    history.replaceState(null, "", "applications.html");
    openForm();
  }
});
