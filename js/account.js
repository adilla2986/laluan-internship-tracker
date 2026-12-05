document.addEventListener("DOMContentLoaded", () => {
  const demo = Auth.isDemo();

  function renderCard() {
    const user = Auth.current();
    const p = Auth.profile();
    const placed = DB.apps.filter((a) => a.status === "Accepted").length;
    const facts = [
      p.email && ["bi-envelope", esc(p.email)],
      p.programme && ["bi-mortarboard", esc(p.programme)],
      p.university && ["bi-geo-alt", esc(p.university)],
      p.semester && ["bi-calendar3", `Semester ${esc(p.semester)}`],
      p.phone && ["bi-telephone", esc(p.phone)],
      p.joined && ["bi-clock-history", `Joined ${fmtDate(p.joined, { day: "numeric", month: "long", year: "numeric" })}`]
    ].filter(Boolean);

    document.getElementById("profileCard").innerHTML = `
      <div class="profile-avatar" aria-hidden="true">${esc(initialsOf(user.name))}</div>
      <h2>${esc(user.name)}</h2>
      <div class="handle">@${esc(user.username)}${demo ? ", demo account" : ""}</div>
      ${facts.length ? `<ul class="profile-facts">${facts.map(([i, t]) => `<li><i class="bi ${i}" aria-hidden="true"></i>${t}</li>`).join("")}</ul>`
                    : `<p class="mt-3 mb-0" style="color:#9aa4bd">Add your programme and university in Profile details.</p>`}
      <div class="profile-stats">
        <div><b>${DB.apps.length}</b><span>Applications</span></div>
        <div><b>${DB.companies.length}</b><span>Companies</span></div>
        <div><b>${placed}</b><span>Placed</span></div>
      </div>`;
  }

  const pf = document.getElementById("profileForm");
  const p = Auth.profile();
  ["name", "email", "programme", "university", "semester", "phone"].forEach((k) => { pf.elements[k].value = p[k] || (k === "name" ? Auth.current().name : ""); });

  pf.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors(pf);
    const data = Object.fromEntries(new FormData(pf));
    Object.keys(data).forEach((k) => (data[k] = data[k].trim()));
    const r = Auth.saveProfile(data);
    if (!r.ok) return fieldError(pf, r.field, r.message);
    renderCard();
    renderNav();          // menu shows the new name
    syncThemeButtons();
    toast("Profile saved");
  });

  const radios = document.querySelectorAll('input[name="theme"]');
  radios.forEach((r) => {
    r.checked = r.value === Theme.pref();
    r.addEventListener("change", () => Theme.set(r.value));
  });

  document.addEventListener("themechange", () => radios.forEach((r) => (r.checked = r.value === Theme.pref())));

  const pw = document.getElementById("pwForm");
  if (demo) {
    document.getElementById("pwNote").textContent = "The demo account’s password is fixed. Create your own account to set a password.";
    pw.querySelectorAll("input, button").forEach((el) => (el.disabled = true));
  }
  pw.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors(pw);
    const r = Auth.changePassword(Object.fromEntries(new FormData(pw)));
    if (!r.ok) return fieldError(pw, r.field, r.message);
    pw.reset();
    toast("Password changed");
  });

  function renderDataNote() {
    document.getElementById("dataNote").textContent =
      `${DB.apps.length} applications and ${DB.companies.length} companies are saved in this browser for @${Auth.current().username}.`;
  }
  document.getElementById("restoreData").hidden = !demo;

  document.getElementById("exportData").addEventListener("click", () => {
    const applications = DB.apps.map((a) => {
      const c = companyById(a.company);
      return {
        "Ref": a.id,
        "Role": a.role,
        "Company": c.name,
        "Sector": c.sector,
        "City": c.city || "",
        "Date applied": a.applied,
        "Stage": a.status,
        "Next step": a.next ? a.next.what : "",
        "Next step date": a.next && a.next.when ? a.next.when.replace("T", " ") : "",
        "Allowance (RM/month)": c.allowance || "",
        "Notes": a.notes || ""
      };
    });
    const companies = DB.companies.map((c) => ({
      "Company": c.name,
      "Sector": c.sector,
      "City": c.city || "",
      "Work mode": c.mode || "",
      "Allowance (RM/month)": c.allowance || "",
      "Intern slots": c.slots || "",
      "Applications close": c.closes || "",
      "Skills": (c.tags || []).join(", "),
      "Your applications": DB.apps.filter((a) => a.company === c.id).length
    }));
    const p = Auth.profile();
    const profile = [
      ["Name", Auth.current().name], ["Username", Auth.current().username], ["Email", p.email || ""],
      ["Programme", p.programme || ""], ["University", p.university || ""], ["Semester", p.semester || ""],
      ["Phone", p.phone || ""], ["Exported on", new Date().toLocaleString("en-MY")]
    ];

    // sheet from rows; the header row is kept even when there is no data yet
    const sheet = (rows, headers) => {
      const ws = XLSX.utils.json_to_sheet(rows, { header: headers });
      ws["!cols"] = headers.map((h) => ({ wch: Math.max(h.length, ...rows.map((r) => String(r[h] ?? "").length)) + 2 }));
      ws["!autofilter"] = { ref: ws["!ref"] };
      return ws;
    };
    const appHeaders = ["Ref", "Role", "Company", "Sector", "City", "Date applied", "Stage", "Next step", "Next step date", "Allowance (RM/month)", "Notes"];
    const coHeaders = ["Company", "Sector", "City", "Work mode", "Allowance (RM/month)", "Intern slots", "Applications close", "Skills", "Your applications"];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet(applications, appHeaders), "Applications");
    XLSX.utils.book_append_sheet(wb, sheet(companies, coHeaders), "Companies");
    const ps = XLSX.utils.aoa_to_sheet(profile);
    ps["!cols"] = [{ wch: 14 }, { wch: 40 }];
    XLSX.utils.book_append_sheet(wb, ps, "Profile");

    XLSX.writeFile(wb, `laluan-${Auth.current().username}-${todayISO()}.xlsx`);
    toast("Excel file downloaded", "bi-file-earmark-spreadsheet");
  });

  document.getElementById("clearData").addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: "Delete all applications and companies?",
      body: "Your profile stays, but every application and company in this account is removed. This can’t be undone.",
      confirmLabel: "Delete all", danger: true
    });
    if (!ok) return;
    Store.clear();
    renderCard(); renderDataNote();
    toast("All applications and companies deleted", "bi-eraser");
  });

  document.getElementById("restoreData").addEventListener("click", () => {
    Store.restoreSample();
    renderCard(); renderDataNote();
    toast("Sample data restored", "bi-arrow-counterclockwise");
  });

  document.getElementById("deleteSection").hidden = demo;
  document.getElementById("deleteAccount").addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: "Delete your account?",
      body: `@${Auth.current().username} and all its data will be removed from this browser, and you’ll be signed out.`,
      confirmLabel: "Delete account", danger: true
    });
    if (ok) Auth.deleteAccount();
  });

  renderCard();
  renderDataNote();
});
