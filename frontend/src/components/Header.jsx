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
          className={`nav-btn ${page === "admin" ? "is-active" : ""}`}
          onClick={() => setPage("admin")}
        >
          Admin
        </button>

        <button
          className="nav-btn theme-toggle"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={isDark}
          onClick={onToggleTheme}
        >
          {isDark ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
            </svg>
          )}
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
