
const DEMO_USER = { username: "student", password: "ims566", name: "Adila Humaira" };
const USERS_KEY = "laluan.users";
const SESSION_KEY = "laluan.session";
const PROFILE_KEY = (u) => `laluan.profile.${u}`;

const Auth = {

  saved() { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); },
  saveAll(list) { localStorage.setItem(USERS_KEY, JSON.stringify(list)); },


  users() { return [DEMO_USER, ...this.saved()]; },

  login(username, password) {
    username = username.trim().toLowerCase();
    if (!username) return { ok: false, field: "username", message: "Enter your username." };
    if (!password) return { ok: false, field: "password", message: "Enter your password." };

    const user = this.users().find((u) => u.username === username);
    if (!user) return { ok: false, field: "username", message: `No account called “${username}”. Check the spelling or create an account.` };
    if (user.password !== password) return { ok: false, field: "password", message: "That password doesn’t match this account. Try again." };

    const profile = this.profile(user.username);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username, name: profile.name || user.name }));
    return { ok: true };
  },

  register({ name, username, password, confirm }) {
    username = username.trim().toLowerCase();
    if (!name.trim()) return { ok: false, field: "name", message: "Enter your full name." };
    if (!/^[a-z0-9_.]{3,20}$/.test(username)) return { ok: false, field: "username", message: "Use 3–20 letters, numbers, dots or underscores." };
    if (this.users().some((u) => u.username === username)) return { ok: false, field: "username", message: "That username is taken. Pick another one." };
    if (password.length < 6) return { ok: false, field: "password", message: "Use at least 6 characters." };
    if (password !== confirm) return { ok: false, field: "confirm", message: "The two passwords don’t match." };

    this.saveAll([...this.saved(), { name: name.trim(), username, password }]);

    localStorage.setItem(PROFILE_KEY(username), JSON.stringify({ name: name.trim(), joined: new Date().toISOString().slice(0, 10) }));
    return { ok: true };
  },

  current() { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); },
  isDemo() { return (this.current() || {}).username === DEMO_USER.username; },

  profile(username = (this.current() || {}).username) {
    const base = username === DEMO_USER.username
      ? { name: DEMO_USER.name, email: "adila.humaira@example.com", programme: "Information Management (IM246)",
          university: "UiTM Puncak Perdana", semester: "6", phone: "", joined: "2026-09-28" }
      : {};
    return { ...base, ...JSON.parse(localStorage.getItem(PROFILE_KEY(username)) || "{}") };
  },
  saveProfile(data) {
    const u = this.current().username;
    if (!data.name.trim()) return { ok: false, field: "name", message: "Enter your full name." };
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { ok: false, field: "email", message: "Enter an email like name@example.com." };
    localStorage.setItem(PROFILE_KEY(u), JSON.stringify({ ...this.profile(u), ...data, name: data.name.trim() }));
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: u, name: data.name.trim() }));
    return { ok: true };
  },

  changePassword({ current, next, confirm }) {
    if (this.isDemo()) return { ok: false, field: "current", message: "The demo account’s password is fixed. Create your own account to change a password." };
    const list = this.saved();
    const me = list.find((u) => u.username === this.current().username);
    if (me.password !== current) return { ok: false, field: "current", message: "That isn’t your current password." };
    if (next.length < 6) return { ok: false, field: "next", message: "Use at least 6 characters." };
    if (next !== confirm) return { ok: false, field: "confirm", message: "The two passwords don’t match." };
    me.password = next;
    this.saveAll(list);
    return { ok: true };
  },

  deleteAccount() {
    const u = this.current().username;
    this.saveAll(this.saved().filter((x) => x.username !== u));
    localStorage.removeItem(PROFILE_KEY(u));
    localStorage.removeItem(`laluan.data.${u}`);
    this.logout();
  },

  logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
  },

  /* Call at the top of every protected page */
  guard() {
    if (!this.current()) window.location.replace("index.html?signin=required");
  }
};
