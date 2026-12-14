function Header({ page, setPage, onLogout, name, isDark, onToggleTheme }) {
  return (
    <header className="topbar">
      <h1 className="topbar-logo">Studious</h1>

      <nav className="topbar-nav">
        <button
          className={`nav-btn ${page === "dashboard" ? "is-active" : ""}`}
          onClick={() => setPage("dashboard")}
        >
          Dashboard
        </button>

        <button
          className={`nav-btn ${page === "stats" ? "is-active" : ""}`}
          onClick={() => setPage("stats")}
        >
          Stats
        </button>

        <button
          className="nav-btn theme-toggle"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={isDark}
          onClick={onToggleTheme}
        >
          {isDark ? "Light mode" : "Dark mode"}
        </button>

        <button className="nav-btn" onClick={onLogout}>
          Logout
        </button>

        <span className="avatar-circle" title={name}>
          {name ? name[0].toUpperCase() : "U"}
        </span>
      </nav>
    </header>
  );
}

export default Header;
