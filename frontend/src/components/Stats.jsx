// local YYYY-MM-DD, so "today" matches the user's own calendar day
const dayKey = (date) => date.toLocaleDateString("en-CA");

function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function Stats({ tasks, sessions }) {
  const completed = tasks.filter((task) => task.is_done).length;
  const percentage = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);
  const focusMinutes = sessions.reduce((total, session) => total + session.duration_minutes, 0);

  // minutes per calendar day
  const perDay = {};
  sessions.forEach((session) => {
    const key = dayKey(new Date(session.completed_at));
    perDay[key] = (perDay[key] ?? 0) + session.duration_minutes;
  });

  // last 7 days, oldest first
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return {
      key: dayKey(date),
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      minutes: perDay[dayKey(date)] ?? 0,
    };
  });
  const maxMinutes = Math.max(...days.map((day) => day.minutes), 1);

  // streak = consecutive days with a session; today doesn't break it until the day is over
  let streak = 0;
  const cursor = new Date();
  if (!perDay[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
  while (perDay[dayKey(cursor)]) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // focus time per task
  const byTask = {};
  sessions.forEach((session) => {
    if (session.task_id) byTask[session.task_id] = (byTask[session.task_id] ?? 0) + session.duration_minutes;
  });
  const topTasks = Object.entries(byTask)
    .map(([id, minutes]) => ({
      id,
      minutes,
      title: tasks.find((task) => task.id === Number(id))?.title ?? "Deleted task",
    }))
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 4);

  return (
    <div className="page-container">
      <h2 className="section-pill">Statistics</h2>

      <div className="stats-kpi-grid">
        <div className="card">
          <p>Total Tasks</p>
          <div className="kpi-value">{tasks.length}</div>
        </div>

        <div className="card">
          <p>Completed Tasks</p>
          <div className="kpi-value">{completed}</div>
        </div>

        <div className="card">
          <p>Completion Rate</p>
          <div className="kpi-value">{percentage}%</div>
        </div>

        <div className="card">
          <p>Focus Time</p>
          <div className="kpi-value">{formatMinutes(focusMinutes)}</div>
        </div>

        <div className="card">
          <p>Sessions</p>
          <div className="kpi-value">{sessions.length}</div>
        </div>

        <div className="card">
          <p>Day Streak</p>
          <div className="kpi-value">{streak}</div>
        </div>
      </div>

      <div className="stats-charts">
        <div className="card">
          <h3 className="chart-title">Focus minutes, last 7 days</h3>

          <div className="bar-chart">
            {days.map((day) => (
              <div className="bar-col" key={day.key}>
                <span className="bar-value">{day.minutes || ""}</span>
                <div className="bar-track">
                  <div className="bar" style={{ height: `${Math.max((day.minutes / maxMinutes) * 100, 3)}%` }} />
                </div>
                <span className="bar-label">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="chart-title">Time per task</h3>

          {topTasks.length === 0 ? (
            <p className="music-note">Finish a Pomodoro session on a task to see it here.</p>
          ) : (
            <ul className="task-time-list">
              {topTasks.map((task) => (
                <li key={task.id}>
                  <div className="task-time-head">
                    <span>{task.title}</span>
                    <span>{formatMinutes(task.minutes)}</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${(task.minutes / topTasks[0].minutes) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default Stats;
