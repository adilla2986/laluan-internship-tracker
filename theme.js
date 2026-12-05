(function () {
  const KEY = "laluan.theme";
  const media = matchMedia("(prefers-color-scheme: dark)");

  const resolve = (pref) => (pref === "system" ? (media.matches ? "dark" : "light") : pref);
  const apply = (pref) => document.documentElement.setAttribute("data-bs-theme", resolve(pref));

  window.Theme = {
    pref: () => localStorage.getItem(KEY) || "system",
    current: () => document.documentElement.getAttribute("data-bs-theme"),
    set(pref) {
      localStorage.setItem(KEY, pref);
      apply(pref);
      document.dispatchEvent(new CustomEvent("themechange"));
    },
    toggle() { this.set(this.current() === "dark" ? "light" : "dark"); }
  };

  apply(Theme.pref());

  media.addEventListener("change", () => {
    if (Theme.pref() === "system") { apply("system"); document.dispatchEvent(new CustomEvent("themechange")); }
  });
})();
