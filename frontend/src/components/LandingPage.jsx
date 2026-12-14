function LandingPage({ onLogin, onSignup }) {
  return (
    <div className="landing-shell">
      <header className="landing-header">
        <div className="landing-logo">Studious<span>.</span></div>
        <nav className="landing-nav" aria-label="Account">
          <button className="landing-login" onClick={onLogin}>Log in</button>
          <button className="btn-pill btn-solid landing-signup" onClick={onSignup}>Get started</button>
        </nav>
      </header>

      <main>
        {/* Introduce the study workflow and let visitors choose login or signup. */}
        <section className="landing-hero">
          <div className="landing-copy">
            <p className="landing-eyebrow">A calmer way to get things done</p>
            <h1>Make space<br />for <span>deep focus.</span></h1>
            <p className="landing-lede">
              Turn a crowded to-do list into a clear plan. Organize what matters,
              focus one session at a time, and see your progress add up.
            </p>
            <div className="landing-cta">
              <button className="btn-pill btn-solid" onClick={onSignup}>Build your study space</button>
              <button className="landing-login" onClick={onLogin}>I already have an account</button>
            </div>
            <div className="landing-points" aria-label="Studious features">
              <span>Prioritize</span>
              <span>Focus</span>
              <span>Reflect</span>
            </div>
          </div>

          {/* This static preview shows the dashboard before an account is needed. */}
          <div className="landing-visual" aria-label="Preview of the Studious dashboard">
            <div className="preview-board">
              <div className="preview-header">
                <div>
                  <span className="preview-kicker">YOUR STUDY SPACE</span>
                  <h2>Today, with intention.</h2>
                </div>
                <span className="preview-spark" aria-hidden="true">✳</span>
              </div>

              <div className="preview-grid">
                <div className="preview-cell">
                  <span className="preview-cell-label">DO FIRST</span>
                  <span className="preview-task"><span className="preview-check">✓</span> Review biology</span>
                  <span className="preview-task"><span className="preview-empty" /> Draft outline</span>
                </div>
                <div className="preview-cell">
                  <span className="preview-cell-label">SCHEDULE</span>
                  <span className="preview-task"><span className="preview-empty" /> Read chapter 4</span>
                  <span className="preview-task"><span className="preview-empty" /> Plan the week</span>
                </div>
                <div className="preview-focus">
                  <div>
                    <span className="preview-kicker">FOCUS SESSION</span>
                    <strong>25:00</strong>
                    <span className="preview-focus-caption">One thing at a time.</span>
                  </div>
                  <div className="preview-focus-ring" aria-hidden="true"><span /></div>
                </div>
              </div>

              <div className="preview-footer">
                <span>Small steps count.</span>
                <span>5 min break · then back to it</span>
              </div>
            </div>
          </div>
        </section>

        {/* A quick feature overview leads into one clear signup prompt. */}
        <section className="landing-features">
          <div className="landing-section-heading">
            <p className="landing-eyebrow">A simple study rhythm</p>
            <h2>From scattered to steady.</h2>
          </div>
          <div className="landing-feature-grid">
            <article className="landing-feature">
              <span className="feature-index">01 / PRIORITIZE</span>
              <h3>Know what matters now.</h3>
              <p>Sort tasks by urgency and importance, so your next step feels clear.</p>
            </article>
            <article className="landing-feature">
              <span className="feature-index">02 / FOCUS</span>
              <h3>Work in focused sessions.</h3>
              <p>Use a Pomodoro timer, take a real break, and return with fresh attention.</p>
            </article>
            <article className="landing-feature">
              <span className="feature-index">03 / REFLECT</span>
              <h3>See your effort add up.</h3>
              <p>Track completed tasks and study sessions to notice your momentum.</p>
            </article>
          </div>
        </section>

        <section className="landing-final-cta">
          <div>
            <p className="landing-eyebrow">Your next good study day starts here</p>
            <h2>Ready when you are.</h2>
          </div>
          <button className="btn-pill btn-solid" onClick={onSignup}>Create your free account</button>
        </section>
      </main>

      <footer className="landing-footer">
        <span>Studious · Plan with purpose. Focus with care.</span>
        <button className="landing-login" onClick={onLogin}>Log in</button>
      </footer>
    </div>
  );
}

export default LandingPage;
