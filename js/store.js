const Store = {
  key() { return `laluan.data.${Auth.current().username}`; },

  load() {
    if (!Auth.current()) return { apps: [], companies: [] };   // guard is redirecting
    const raw = localStorage.getItem(this.key());
    if (raw) return JSON.parse(raw);
    const fresh = Auth.isDemo()
      ? { apps: structuredClone(SEED_APPLICATIONS), companies: structuredClone(SEED_COMPANIES) }
      : { apps: [], companies: [] };
    localStorage.setItem(this.key(), JSON.stringify(fresh));
    return fresh;
  },

  save() { localStorage.setItem(this.key(), JSON.stringify(DB)); },

  nextAppId() {
    const max = DB.apps.reduce((m, a) => Math.max(m, parseInt(a.id.slice(2), 10) || 0), 100);
    return `A-${max + 1}`;
  },
  nextCompanyId() { return `c${Date.now().toString(36)}`; },

  clear() { DB.apps = []; DB.companies = []; this.save(); },

  restoreSample() { localStorage.removeItem(this.key()); Object.assign(DB, this.load()); }
};

const DB = Store.load();
const companyById = (id) => DB.companies.find((c) => c.id === id) || { name: "Unknown company", sector: "Other", city: "", allowance: 0 };

const TODAY = Auth.isDemo() ? new Date("2026-12-05T09:00:00") : new Date();
const todayISO = () => {
  const d = TODAY; const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
