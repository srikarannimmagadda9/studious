import { useCallback, useEffect, useState } from "react";
import * as api from "./api";
import Header from "./components/Header";
import Matrix from "./components/Matrix";
import Timer from "./components/Timer";
import Completion from "./components/Completion";
import MusicPlayer from "./components/MusicPlayer";
import Stats from "./components/Stats";
import AdminPage from "./components/AdminPage";
import Auth from "./components/Auth";
import LandingPage from "./components/LandingPage";
import "./App.css";

function App() {
  const [user, setUser] = useState(null); // { id, name, email }
  const [booting, setBooting] = useState(Boolean(api.getToken()));
  const [page, setPage] = useState("dashboard");
  const [authMode, setAuthMode] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(() => (
    localStorage.getItem("studious-theme") === "dark" ? "dark" : "light"
  ));

  // Keep the theme choice across refreshes and apply it at the document root.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("studious-theme", theme);
  }, [theme]);

  // Load both dashboard lists together after login or when the app is refreshed.
  const loadData = useCallback(async () => {
    const [taskList, sessionList] = await Promise.all([api.listTasks(), api.listSessions()]);
    setTasks(taskList);
    setSessions(sessionList);
  }, []);

  function handleLogout() {
    api.clearToken();
    setUser(null);
    setTasks([]);
    setSessions([]);
    setError("");
    setPage("dashboard");
    setAuthMode(null);
  }

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  // A failed call: expired login -> back to the login page, anything else -> banner
  function handleError(err) {
    if (err.status === 401) handleLogout();
    else setError(err.message);
  }

  // Stay logged in across page refreshes
  useEffect(() => {
    if (!api.getToken()) return;
    api.me()
      .then(async (u) => {
        setUser(u);
        await loadData();
      })
      .catch((err) => {
        if (err.status === 401) api.clearToken();
        else setError(err.message);
      })
      .finally(() => setBooting(false));
  }, [loadData]);

  async function handleAuthed({ access_token, user: authedUser }) {
    api.setToken(access_token);
    setUser(authedUser);
    setPage("dashboard");
    setAuthMode(null);
    setError("");
    try {
      await loadData();
    } catch (err) {
      handleError(err);
    }
  }

  // Update local state only after the matching API request succeeds.
  async function addTask(title, quadrant, due_date) {
    try {
      const task = await api.createTask({ title, quadrant, due_date });
      setTasks((previous) => [...previous, task]);
    } catch (err) {
      handleError(err);
    }
  }

  async function updateTask(id, patch) {
    try {
      const task = await api.updateTask(id, patch);
      setTasks((previous) => previous.map((item) => (item.id === id ? task : item)));
    } catch (err) {
      handleError(err);
    }
  }

  async function deleteTask(id) {
    try {
      await api.deleteTask(id);
      setTasks((previous) => previous.filter((item) => item.id !== id));
    } catch (err) {
      handleError(err);
    }
  }

  const handleSessionComplete = useCallback(async (session) => {
    try {
      const saved = await api.createSession(session);
      setSessions((previous) => [...previous, saved]);
      return true;
    } catch (err) {
      if (err.status === 401) handleLogout();
      else setError(err.message);
      return false;
    }
  }, []);

  // Resolve the saved login first so the landing page never flashes over a session.
  if (booting) return <p className="page-container">Loading…</p>;

  if (!user) {
    if (authMode === null) {
      return (
        <LandingPage
          onLogin={() => setAuthMode("login")}
          onSignup={() => setAuthMode("signup")}
        />
      );
    }

    return (
      <Auth
        onAuthed={handleAuthed}
        initialMode={authMode}
        onBack={() => setAuthMode(null)}
      />
    );
  }

  return (
    <>
      <Header
        page={page}
        setPage={setPage}
        name={user.name}
        onLogout={handleLogout}
        isDark={theme === "dark"}
        onToggleTheme={toggleTheme}
      />

      {error && (
        <div className="app-error" role="alert">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">✕</button>
        </div>
      )}

      <main className="page-container" hidden={page !== "dashboard"}>
        <div className="dashboard-grid">
          <div className="dashboard-col">
            <Matrix
              tasks={tasks}
              onAddTask={addTask}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
            />
          </div>

          <div className="dashboard-col">
            <Timer tasks={tasks} onSessionComplete={handleSessionComplete} />
          </div>

          <div className="dashboard-col">
            <Completion tasks={tasks} />
            <MusicPlayer />
          </div>
        </div>
      </main>

      {page === "stats" && <Stats tasks={tasks} sessions={sessions} />}
      {page === "admin" && <AdminPage onUnauthorized={handleLogout} />}

      <footer className="app-footer">
        <span>Studious · Keep your next step clear.</span>
        <button className="footer-admin-link" onClick={() => setPage("admin")}>Admin</button>
      </footer>
    </>
  );
}

export default App;
