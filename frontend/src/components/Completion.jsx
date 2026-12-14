function Completion({ tasks }) {
  // Progress reflects the tasks currently loaded for the signed-in user.
  const total = tasks.length;
  const completed = tasks.filter((task) => task.is_done).length;

  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <section className="section-block">
      <h2 className="section-pill">Completion</h2>

      <div className="card">
        <div className="completion-meta">
          <span className="completion-count">
            {completed}/{total} tasks
          </span>

          <span className="completion-pct">{percentage}%</span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-label="Tasks completed"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-fill" style={{ width: `${percentage}%` }} />
        </div>
      </div>
    </section>
  );
}

export default Completion;
