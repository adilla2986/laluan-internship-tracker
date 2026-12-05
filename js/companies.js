
const SECTOR_COLORS = {
  "Data & Analytics": "#2b44d6", "Records & Archives": "#6b4e9b", "Finance": "#33415f",
  "Library & Info": "#1f7a8c", "Media & Content": "#b8475f", "Healthcare IT": "#1f8a5b",
  "Public Sector": "#5b6782", "Logistics": "#8a5a1f", "Education": "#c26d1a", "Other": "#4d5870"
};
const STAGE_ORDER = ["Accepted", "Offer", "Interview", "Applied", "Rejected"];

document.addEventListener("DOMContentLoaded", () => {
  const state = { q: "", sector: "All", sort: "closes" };
  const form = document.getElementById("coForm");
  const modal = new bootstrap.Modal(document.getElementById("coModal"));
  let editingId = null;

  function fillSectorFilter() {
    const sectors = [...new Set(DB.companies.map((c) => c.sector))].sort();
    const sel = document.getElementById("sector");
    sel.innerHTML = `<option value="All">All sectors</option>` + sectors.map((s) => `<option>${esc(s)}</option>`).join("");
    sel.value = sectors.includes(state.sector) ? state.sector : "All";
    state.sector = sel.value;
  }
  document.getElementById("sector").addEventListener("change", (e) => { state.sector = e.target.value; render(); });
  document.getElementById("sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  document.getElementById("q").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });

  function render() {
    const grid = document.getElementById("grid");
    document.getElementById("toolbar").hidden = !DB.companies.length;

    if (!DB.companies.length) {
      document.getElementById("resultCount").textContent = "";
      grid.innerHTML = `
        <div class="panel" style="grid-column:1/-1">
          <div class="empty">
            <div class="empty-mark" aria-hidden="true"><i class="bi bi-buildings"></i></div>
            <h3 class="h5">No companies yet</h3>
            <p>Add the organisations you want to apply to, so you can compare allowance and closing dates. Companies you add with an application appear here too.</p>
            <button class="btn btn-primary" type="button" data-add><i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Add your first company</button>
          </div>
        </div>`;
      return;
    }

    const list = DB.companies
      .filter((c) => state.sector === "All" || c.sector === state.sector)
      .filter((c) => !state.q || `${c.name} ${c.city} ${(c.tags || []).join(" ")}`.toLowerCase().includes(state.q))
      .sort({
        closes: (a, b) => (a.closes || "9999").localeCompare(b.closes || "9999"),
        allowance: (a, b) => (b.allowance || 0) - (a.allowance || 0),
        name: (a, b) => a.name.localeCompare(b.name)
      }[state.sort]);

    document.getElementById("resultCount").textContent = `Showing ${list.length} of ${DB.companies.length} companies.`;

    if (!list.length) {
      grid.innerHTML = `<p class="table-empty" style="grid-column:1/-1">No companies match these filters. Try another sector or a shorter search.</p>`;
      return;
    }

    grid.innerHTML = list.map((c) => {
      const mine = DB.apps.filter((a) => a.company === c.id);
      const top = mine.length ? STAGE_ORDER.find((k) => mine.some((a) => a.status === k)) : null;
      const left = c.closes ? daysBetween(TODAY.toDateString(), c.closes) : null;
      const words = c.name.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w) && !/^(Sdn|Bhd|Berhad)$/.test(w));
      const initials = words.slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
      let closes = `<span class="text-muted-ink">No closing date</span>`;
      if (left !== null) closes = left < 0 ? `<span class="text-muted-ink">Closed ${fmtDate(c.closes)}</span>`
        : `<span class="${left <= 14 ? "closing-soon" : "text-muted-ink"}">Closes ${fmtDate(c.closes)}${left <= 14 ? `, ${left} day${left === 1 ? "" : "s"} left` : ""}</span>`;

      return `
        <article class="company">
          <div class="company-top">
            <span class="logo-tile" style="background:${SECTOR_COLORS[c.sector] || SECTOR_COLORS.Other}" aria-hidden="true">${esc(initials)}</span>
            <div class="min-w-0 flex-grow-1">
              <h3>${esc(c.name)}</h3>
              <div class="cell-sub">${esc(c.sector)}${c.city ? `, ${esc(c.city)}` : ""}</div>
            </div>
            <div class="row-actions">
              <button class="btn btn-icon" type="button" data-edit="${esc(c.id)}" aria-label="Edit ${esc(c.name)}" title="Edit"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-icon" type="button" data-delete="${esc(c.id)}" aria-label="Delete ${esc(c.name)}" title="Delete"><i class="bi bi-trash3"></i></button>
            </div>
          </div>
          <dl>
            <div><dt>Allowance</dt><dd>${c.allowance ? `RM${Number(c.allowance).toLocaleString()}` : "Not set"}</dd></div>
            <div><dt>Slots</dt><dd>${c.slots || "Not set"}</dd></div>
            <div><dt>Mode</dt><dd>${esc(c.mode) || "Not set"}</dd></div>
          </dl>
          ${(c.tags || []).length ? `<div class="tags">${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
          <div class="company-foot">
            ${closes}
            ${top ? `<a class="pill ${top}" href="applications.html?status=${top}" title="${mine.length} application${mine.length > 1 ? "s" : ""} here">${top}</a>`
                  : `<span class="cell-sub">Not applied</span>`}
          </div>
        </article>`;
    }).join("");
  }

  document.getElementById("grid").addEventListener("click", async (e) => {
    const t = e.target.closest("[data-edit],[data-delete],[data-add]");
    if (!t) return;
    if (t.dataset.add !== undefined) return openForm();
    if (t.dataset.edit) return openForm(DB.companies.find((c) => c.id === t.dataset.edit));

    const c = DB.companies.find((x) => x.id === t.dataset.delete);
    const used = DB.apps.filter((a) => a.company === c.id).length;
    if (used) {
      toast(`${c.name} has ${used} application${used > 1 ? "s" : ""}. Delete those first.`, "bi-info-circle");
      return;
    }
    const ok = await confirmDialog({ title: "Delete this company?", body: `${c.name} will be removed from your list.`, confirmLabel: "Delete company", danger: true });
    if (!ok) return;
    DB.companies = DB.companies.filter((x) => x.id !== c.id);
    Store.save();
    fillSectorFilter(); render();
    toast("Company deleted", "bi-trash3");
  });

  document.getElementById("cSector").innerHTML = SECTORS.map((s) => `<option>${s}</option>`).join("");

  function openForm(c = null) {
    editingId = c ? c.id : null;
    form.reset();
    clearErrors(form);
    document.getElementById("coModalTitle").textContent = c ? "Edit company" : "Add company";
    document.getElementById("coSave").textContent = c ? "Save changes" : "Save company";
    const el = form.elements;
    el.name.value = c ? c.name : "";
    el.sector.value = c ? c.sector : SECTORS[0];
    el.city.value = c ? c.city || "" : "";
    el.mode.value = c && c.mode ? c.mode : "On-site";
    el.allowance.value = c && c.allowance ? c.allowance : "";
    el.slots.value = c && c.slots ? c.slots : "";
    el.closes.value = c ? c.closes || "" : "";
    el.tags.value = c ? (c.tags || []).join(", ") : "";
    modal.show();
  }
  document.getElementById("addCompany").addEventListener("click", () => openForm());
  document.getElementById("coModal").addEventListener("shown.bs.modal", () => form.elements.name.focus());

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors(form);
    const f = Object.fromEntries(new FormData(form));
    const name = f.name.trim();
    if (!name) return fieldError(form, "name", "Enter the company’s name.");
    if (DB.companies.some((c) => c.id !== editingId && c.name.toLowerCase() === name.toLowerCase()))
      return fieldError(form, "name", "This company is already in your list.");
    if (f.allowance && Number(f.allowance) < 0) return fieldError(form, "allowance", "Allowance can’t be negative.");
    if (f.slots && Number(f.slots) < 1) return fieldError(form, "slots", "Use 1 or more, or leave it empty.");

    const record = {
      name, sector: f.sector, city: f.city.trim(), mode: f.mode,
      allowance: Number(f.allowance) || 0, slots: Number(f.slots) || null, closes: f.closes,
      tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean)
    };
    if (editingId) Object.assign(DB.companies.find((c) => c.id === editingId), record);
    else DB.companies.push({ id: Store.nextCompanyId(), ...record });

    Store.save();
    modal.hide();
    fillSectorFilter(); render();
    toast(editingId ? "Changes saved" : "Company added");
  });

  fillSectorFilter();
  render();
});
