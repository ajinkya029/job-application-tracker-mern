import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  LayoutDashboard,
  ChartNoAxesCombined,
  Settings,
  ExternalLink,
  MapPin,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  ChevronDown,
  Sparkles,
  LogOut,
  Moon,
  Sun,
  UserRound,
  LockKeyhole,
  Mail,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
} from "lucide-react";
import "./style.css";

const API = "http://localhost:5000/api";
const statuses = ["Applied", "Interview", "Offer", "Rejected", "Saved"];
const blank = {
  company: "",
  role: "",
  status: "Applied",
  location: "",
  jobUrl: "",
  appliedDate: new Date().toISOString().slice(0, 10),
  notes: "",
};
const statusClass = (s) => (s || "").toLowerCase();
const authClient = () =>
  axios.create({
    baseURL: API,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("careerflow_token") || ""}`,
    },
  });

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await axios.post(`${API}/auth/${mode}`, {
        name,
        email,
        password,
      });
      localStorage.setItem("careerflow_token", data.token);
      onAuthenticated(data.user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not connect. Check API and MongoDB.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand auth-brand">
          <div className="brand-mark">
            <BriefcaseBusiness size={19} />
          </div>
          <span>
            career<span className="brand-accent">flow</span>
          </span>
        </div>
        <div className="auth-intro">
          <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>
            {mode === "login" ? "Welcome back." : "Build your workspace."}
          </h1>
          <p>
            {mode === "login"
              ? "Sign in to keep your job search organized."
              : "Create an account and start tracking your opportunities."}
          </p>
        </div>
        <form onSubmit={submit} className="auth-form">
          {mode === "register" && (
            <label>
              <span>
                <UserRound size={15} /> Full name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
                autoComplete="name"
              />
            </label>
          )}
          <label>
            <span>
              <Mail size={15} /> Email address
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </label>
          <label>
            <span>
              <LockKeyhole size={15} /> Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "register" ? "At least 8 characters" : "Your password"
              }
              minLength={mode === "register" ? 8 : 1}
              required
              autoComplete={
                mode === "register" ? "new-password" : "current-password"
              }
            />
          </label>
          {error && <div className="error auth-error">{error}</div>}
          <button className="primary auth-submit" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}{" "}
            <ArrowUpRight size={16} />
          </button>
        </form>
        <div className="auth-switch">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}{" "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </div>
        <div className="auth-footnote">
          Your applications are private to your account.
        </div>
      </div>
    </div>
  );
}
function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    saved: 0,
  });
  const [tab, setTab] = useState("Dashboard");
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analytics, setAnalytics] = useState({
    byStatus: [],
    byMonth: [],
    recent: [],
  });
  const [theme, setTheme] = useState(
    localStorage.getItem("careerflow_theme") || "light",
  );
  const [profileName, setProfileName] = useState("");
  const [settingsSaved, setSettingsSaved] = useState("");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("careerflow_theme", theme);
  }, [theme]);
  useEffect(() => {
    const token = localStorage.getItem("careerflow_token");
    if (!token) {
      setAuthChecking(false);
      return;
    }
    authClient()
      .get("/auth/me")
      .then(({ data }) => {
        setUser(data);
        setProfileName(data.name);
      })
      .catch(() => {
        localStorage.removeItem("careerflow_token");
      })
      .finally(() => setAuthChecking(false));
  }, []);
  async function refresh() {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const [a, s] = await Promise.all([
        authClient().get("/applications", { params: { status, search } }),
        authClient().get("/stats"),
      ]);
      setApplications(a.data);
      setStats(s.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load data. Check server and database.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (user) refresh();
  }, [user, status, search]);
  useEffect(() => {
    if (user) {
      authClient()
        .get("/analytics")
        .then(({ data }) => setAnalytics(data))
        .catch(() => {});
    }
  }, [user, applications]);
  function logout() {
    localStorage.removeItem("careerflow_token");
    setUser(null);
    setApplications([]);
    setStats({
      total: 0,
      applied: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
      saved: 0,
    });
    setTab("Dashboard");
  }
  function openNew() {
    setEditing(null);
    setForm(blank);
    setModal(true);
  }
  function openEdit(item) {
    setEditing(item._id);
    setForm({
      ...blank,
      ...item,
      appliedDate: item.appliedDate?.slice(0, 10) || blank.appliedDate,
    });
    setModal(true);
  }
  async function save(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        appliedDate: form.appliedDate || new Date().toISOString(),
      };
      if (editing) await authClient().put(`/applications/${editing}`, payload);
      else await authClient().post("/applications", payload);
      setModal(false);
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed.");
    }
  }
  async function remove(id) {
    if (!confirm("Delete this application?")) return;
    try {
      await authClient().delete(`/applications/${id}`);
      refresh();
    } catch {
      setError("Could not delete application.");
    }
  }
  async function saveProfile(e) {
    e.preventDefault();
    setSettingsSaved("");
    try {
      const { data } = await authClient().put("/auth/profile", {
        name: profileName,
      });
      setUser({ ...user, ...data });
      setSettingsSaved("Profile saved successfully.");
    } catch (e) {
      setSettingsSaved(e.response?.data?.message || "Could not save profile.");
    }
  }
  const cards = [
    {
      label: "Total applications",
      value: stats.total,
      icon: BriefcaseBusiness,
      hint: "All tracked roles",
      key: "total",
    },
    {
      label: "Interviews",
      value: stats.interview,
      icon: ChartNoAxesCombined,
      hint: "In the interview process",
      key: "interview",
    },
    {
      label: "Offers",
      value: stats.offer,
      icon: Sparkles,
      hint: "Offers received",
      key: "offer",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: ChartNoAxesCombined,
      hint: "Keep moving forward",
      key: "rejected",
    },
  ];
  const filteredAll = applications;
  const recent = useMemo(() => applications.slice(0, 5), [applications]);
  if (authChecking)
    return (
      <div className="auth-page">
        <div className="auth-loading">Loading Careerflow…</div>
      </div>
    );
  if (!user)
    return (
      <AuthScreen
        onAuthenticated={(u) => {
          setUser(u);
          setProfileName(u.name);
          setTab("Dashboard");
        }}
      />
    );
  const nav = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Applications", icon: BriefcaseBusiness },
    { name: "Analytics", icon: ChartNoAxesCombined },
    { name: "Settings", icon: Settings },
  ];
  const table = (items) =>
    loading ? (
      <div className="empty">Loading applications…</div>
    ) : items.length === 0 ? (
      <div className="empty">
        <div className="empty-icon">
          <BriefcaseBusiness size={22} />
        </div>
        <strong>No applications found</strong>
        <span>
          {search || status !== "All"
            ? "Try adjusting your search or filter."
            : "Add your first job to start tracking your progress."}
        </span>
        <button className="primary small" onClick={openNew}>
          <Plus size={16} /> Add application
        </button>
      </div>
    ) : (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>COMPANY & ROLE</th>
              <th>LOCATION</th>
              <th>APPLIED DATE</th>
              <th>STATUS</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id}>
                <td>
                  <div className="company-cell">
                    <div className="company-logo">
                      {(a.company || "?").slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <strong>{a.company}</strong>
                      <span>{a.role}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="location">
                    <MapPin size={14} />
                    {a.location || "—"}
                  </span>
                </td>
                <td>
                  <span className="date">
                    <CalendarDays size={14} />
                    {a.appliedDate
                      ? new Date(a.appliedDate).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "—"}
                  </span>
                </td>
                <td>
                  <span className={`badge ${statusClass(a.status)}`}>
                    <i />
                    {a.status}
                  </span>
                </td>
                <td>
                  <div className="row-actions">
                    {a.jobUrl && (
                      <a
                        href={a.jobUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Open job post"
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                    <button onClick={() => openEdit(a)} title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(a._id)} title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  const panelHeader = (title, subtitle, buttonText = "Add new") => (
    <div className="panel-header">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <button className="outline" onClick={openNew}>
        <Plus size={16} />
        {buttonText}
      </button>
    </div>
  );
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <BriefcaseBusiness size={19} />
          </div>
          <span>
            career<span className="brand-accent">flow</span>
          </span>
        </div>
        <div className="nav-label">WORKSPACE</div>
        {nav.slice(0, 3).map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`nav-item ${tab === name ? "active" : ""}`}
            onClick={() => {
              setTab(name);
              setStatus("All");
              setSearch("");
            }}
          >
            <Icon size={18} />
            {name}
            {name === "Applications" && (
              <span className="nav-count">{stats.total}</span>
            )}
          </button>
        ))}
        <div className="nav-label lower">PREFERENCES</div>
        <button
          className={`nav-item ${tab === "Settings" ? "active" : ""}`}
          onClick={() => setTab("Settings")}
        >
          <Settings size={18} />
          Settings
        </button>
        <div className="sidebar-bottom">
          <div className="mini-avatar">
            {user.name?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <strong>{user.name}</strong>
            <small>Personal workspace</small>
          </div>
          <button className="logout-mini" title="Sign out" onClick={logout}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <b>{tab}</b>
          </div>
          <div className="top-actions">
            <button
              className="icon-button"
              title={
                theme === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <div className="avatar">{user.name?.slice(0, 2).toUpperCase()}</div>
          </div>
        </header>
        <div className="content">
          {tab === "Dashboard" && (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">
                    YOUR JOB SEARCH SNAPSHOT <span>✦</span>
                  </div>
                  <h1>
                    Your job search, <span>in focus.</span>
                  </h1>
                  <p>
                    Keep track of every opportunity and stay one step closer to
                    your next role.
                  </p>
                </div>
                <button className="primary" onClick={openNew}>
                  <Plus size={18} /> Add application
                </button>
              </div>
              <section className="stats-grid">
                {cards.map((c) => (
                  <div className="stat-card" key={c.key}>
                    <div className="stat-top">
                      <span>{c.label}</span>
                      <div className="stat-icon">
                        <c.icon size={18} />
                      </div>
                    </div>
                    <div className="stat-value">{c.value}</div>
                    <div className="stat-hint">{c.hint}</div>
                  </div>
                ))}
              </section>
              <section className="panel">
                {panelHeader(
                  "Recent applications",
                  "Your latest tracked opportunities",
                )}
                <div className="filters">
                  <div className="search-box">
                    <Search size={17} />
                    <input
                      placeholder="Search company, role, location..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <button onClick={() => setSearch("")}>
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <div className="status-tabs">
                    {["All", ...statuses].map((s) => (
                      <button
                        className={status === s ? "selected" : ""}
                        key={s}
                        onClick={() => setStatus(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                {error && <div className="error">{error}</div>}
                {table(recent)}
                <button
                  className="view-all"
                  onClick={() => {
                    setTab("Applications");
                    setSearch("");
                    setStatus("All");
                  }}
                >
                  View all applications <ArrowUpRight size={15} />
                </button>
              </section>
            </>
          )}
          {tab === "Applications" && (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">APPLICATION WORKSPACE</div>
                  <h1>
                    Applications <span>list.</span>
                  </h1>
                  <p>All your tracked roles, in one place.</p>
                </div>
                <button className="primary" onClick={openNew}>
                  <Plus size={18} /> Add application
                </button>
              </div>
              <section className="panel">
                {panelHeader(
                  "All applications",
                  "Search, filter, update or delete tracked roles",
                )}
                <div className="filters">
                  <div className="search-box">
                    <Search size={17} />
                    <input
                      placeholder="Search company, role, location..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <button onClick={() => setSearch("")}>
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <div className="status-tabs">
                    {["All", ...statuses].map((s) => (
                      <button
                        className={status === s ? "selected" : ""}
                        key={s}
                        onClick={() => setStatus(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                {error && <div className="error">{error}</div>}
                {table(filteredAll)}
              </section>
            </>
          )}
          {tab === "Analytics" && (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">DATA-DRIVEN JOB SEARCH</div>
                  <h1>
                    Search <span>analytics.</span>
                  </h1>
                  <p>
                    See where your applications stand and how your search is
                    progressing.
                  </p>
                </div>
              </div>
              <section className="stats-grid">
                {cards.map((c) => (
                  <div className="stat-card" key={c.key}>
                    <div className="stat-top">
                      <span>{c.label}</span>
                      <div className="stat-icon">
                        <c.icon size={18} />
                      </div>
                    </div>
                    <div className="stat-value">{c.value}</div>
                    <div className="stat-hint">{c.hint}</div>
                  </div>
                ))}
              </section>
              <div className="analytics-grid">
                <section className="panel analytics-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Applications by status</h2>
                      <p>Current pipeline distribution</p>
                    </div>
                  </div>
                  <div className="bars">
                    {statuses.map((s) => {
                      const value = stats[s.toLowerCase()] || 0;
                      const pct = stats.total
                        ? Math.round((value / stats.total) * 100)
                        : 0;
                      return (
                        <div className="bar-row" key={s}>
                          <div className="bar-label">
                            <span>{s}</span>
                            <b>
                              {value} <small>({pct}%)</small>
                            </b>
                          </div>
                          <div className="bar-track">
                            <div
                              className={`bar-fill ${statusClass(s)}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pipeline-summary">
                    <div>
                      <strong>{stats.total}</strong>
                      <span>total roles tracked</span>
                    </div>
                    <div>
                      <strong>
                        {stats.total
                          ? Math.round(
                              ((stats.interview + stats.offer) / stats.total) *
                                100,
                            )
                          : 0}
                        %
                      </strong>
                      <span>interview or offer rate</span>
                    </div>
                  </div>
                </section>
                <section className="panel analytics-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Recent activity</h2>
                      <p>Latest changes to your tracker</p>
                    </div>
                  </div>
                  {analytics.recent?.length ? (
                    <div className="activity-list">
                      {analytics.recent.map((item, i) => (
                        <div className="activity-item" key={item._id || i}>
                          <div
                            className={`activity-icon ${statusClass(item.status)}`}
                          >
                            <Clock3 size={16} />
                          </div>
                          <div>
                            <strong>{item.company}</strong>
                            <span>{item.role}</span>
                            <small>
                              Updated{" "}
                              {new Date(item.updatedAt).toLocaleDateString()}
                            </small>
                          </div>
                          <span className={`badge ${statusClass(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty compact">
                      No activity yet — create an application to get started.
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
          {tab === "Settings" && (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">WORKSPACE PREFERENCES</div>
                  <h1>
                    Settings <span>& profile.</span>
                  </h1>
                  <p>Manage your account details and app preferences.</p>
                </div>
              </div>
              <div className="settings-grid">
                <section className="panel settings-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Profile details</h2>
                      <p>Update your personal workspace profile.</p>
                    </div>
                  </div>
                  <form className="settings-form" onSubmit={saveProfile}>
                    <label>
                      Display name
                      <input
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        required
                      />
                    </label>
                    <label>
                      Email address
                      <input value={user.email} disabled />
                    </label>
                    {settingsSaved && (
                      <div className="settings-message">{settingsSaved}</div>
                    )}
                    <button className="primary">
                      <CheckCircle2 size={16} /> Save profile
                    </button>
                  </form>
                </section>
                <section className="panel settings-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Appearance</h2>
                      <p>Choose the interface theme.</p>
                    </div>
                  </div>
                  <div className="theme-choice">
                    <div className="theme-icon">
                      {theme === "light" ? (
                        <Sun size={20} />
                      ) : (
                        <Moon size={20} />
                      )}
                    </div>
                    <div>
                      <strong>
                        {theme === "light" ? "Light theme" : "Dark theme"}
                      </strong>
                      <span>Current appearance</span>
                    </div>
                    <button
                      className="outline"
                      onClick={() =>
                        setTheme(theme === "light" ? "dark" : "light")
                      }
                    >
                      Switch to {theme === "light" ? "dark" : "light"}
                    </button>
                  </div>
                  <div className="setting-divider" />
                  <div className="theme-desc">
                    Your theme choice is saved locally on this device.
                  </div>
                </section>
                <section className="panel settings-panel security-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Account & security</h2>
                      <p>Basic account information and session controls.</p>
                    </div>
                  </div>
                  <div className="account-row">
                    <LockKeyhole size={17} />
                    <div>
                      <strong>Password-protected account</strong>
                      <span>Passwords are hashed before storage.</span>
                    </div>
                  </div>
                  <div className="account-row">
                    <Mail size={17} />
                    <div>
                      <strong>{user.email}</strong>
                      <span>Signed in email</span>
                    </div>
                  </div>
                  <button className="outline logout-button" onClick={logout}>
                    <LogOut size={16} /> Sign out
                  </button>
                </section>
              </div>
            </>
          )}
        </div>
        <footer>
          Built for your next career move <span>•</span> Keep showing up.
        </footer>
      </main>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <div className="modal">
            <div className="modal-heading">
              <div>
                <h2>{editing ? "Edit application" : "Add application"}</h2>
                <p>
                  Capture the details so you can keep your search organized.
                </p>
              </div>
              <button className="close" onClick={() => setModal(false)}>
                <X size={19} />
              </button>
            </div>
            <form onSubmit={save}>
              <div className="form-grid">
                <label>
                  Company name *
                  <input
                    required
                    value={form.company}
                    onChange={(e) =>
                      setForm({ ...form, company: e.target.value })
                    }
                    placeholder="e.g. Acme Inc."
                  />
                </label>
                <label>
                  Job title *
                  <input
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g. Frontend Developer"
                  />
                </label>
                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Location
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="Remote / City"
                  />
                </label>
                <label>
                  Applied date
                  <input
                    type="date"
                    value={form.appliedDate || ""}
                    onChange={(e) =>
                      setForm({ ...form, appliedDate: e.target.value })
                    }
                  />
                </label>
                <label>
                  Job posting URL
                  <input
                    type="url"
                    value={form.jobUrl}
                    onChange={(e) =>
                      setForm({ ...form, jobUrl: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </label>
                <label className="full">
                  Notes
                  <textarea
                    rows="3"
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Interview details, follow-up reminders, contact info..."
                  />
                </label>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="outline"
                  onClick={() => setModal(false)}
                >
                  Cancel
                </button>
                <button className="primary" type="submit">
                  {editing ? "Save changes" : "Create application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
