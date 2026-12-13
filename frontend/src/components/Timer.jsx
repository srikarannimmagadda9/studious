import { useState, useEffect, useCallback } from "react";

const FOCUS_MINUTES = 25;
// "Demo" runs a 10-second session so a live demo can show a session being saved.
// It is saved as a normal 25-minute session.
const LENGTHS = {
  focus: { label: "25 min", seconds: FOCUS_MINUTES * 60 },
  demo: { label: "10 sec (demo)", seconds: 10 },
};

function Timer({ tasks, onSessionComplete }) {
  const [length, setLength] = useState("focus");
  const [seconds, setSeconds] = useState(LENGTHS.focus.seconds);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedTask, setSelectedTask] = useState("");
  const [notice, setNotice] = useState("");

  const total = LENGTHS[length].seconds;
  const untouched = seconds === total;
  const elapsedSeconds = total - seconds;
  const hasElapsed = elapsedSeconds > 0;

  useEffect(() => {
    if (!running || seconds === 0) return;

    const timer = setTimeout(() => {
      setSeconds(seconds - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [running, seconds]);

  const saveSession = useCallback(async (durationMinutes) => {
    setRunning(false);
    setSaving(true);
    setNotice("");
    try {
      const saved = await onSessionComplete({
        task_id: Number(selectedTask) || null,
        duration_minutes: durationMinutes,
        completed_at: new Date().toISOString(),
      });
      if (saved) {
        setNotice(`Session saved (${durationMinutes} min). Nice work!`);
        setSeconds(total);
      } else {
        setNotice("Session could not be saved. You can retry.");
      }
    } finally {
      setSaving(false);
    }
  }, [onSessionComplete, selectedTask, total]);

  useEffect(() => {
    if (seconds === 0 && running) saveSession(FOCUS_MINUTES);
  }, [seconds, running, saveSession]);

  function finishEarly() {
    if (!hasElapsed) return;
    saveSession(Math.max(1, Math.ceil(elapsedSeconds / 60)));
  }

  function resetTimer() {
    setRunning(false);
    setSeconds(total);
  }

  function changeLength(next) {
    setLength(next);
    setRunning(false);
    setSeconds(LENGTHS[next].seconds);
  }

  function toggle() {
    setNotice("");
    setRunning(!running);
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const progress = seconds / total;

  return (
    <section className="section-block">
      <h2 className="section-pill">Pomodoro Timer</h2>

      <div className="card">
        <div className="timer-ring-wrap">
          <svg className="timer-svg" viewBox="0 0 220 220" aria-hidden="true">
            <circle className="timer-track" cx="110" cy="110" r="98" />

            <circle
              className="timer-progress"
              cx="110"
              cy="110"
              r="98"
              strokeDasharray="615.75"
              strokeDashoffset={615.75 * (1 - progress)}
            />
          </svg>

          <div className="timer-readout">
            <div className="timer-digits" role="timer">
              {String(minutes).padStart(2, "0")}:{String(remainingSeconds).padStart(2, "0")}
            </div>

            <div className="timer-session">Focus Session</div>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="timer-task">Select Task</label>

          <select
            id="timer-task"
            className="select-input"
            value={selectedTask}
            disabled={running || !untouched}
            onChange={(e) => setSelectedTask(e.target.value)}
          >
            <option value="">Choose a task</option>

            {tasks.filter((task) => !task.is_done).map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="timer-length">Length</label>

          <select
            id="timer-length"
            className="select-input"
            value={length}
            disabled={running || !untouched}
            onChange={(e) => changeLength(e.target.value)}
          >
            {Object.entries(LENGTHS).map(([key, option]) => (
              <option key={key} value={key}>{option.label}</option>
            ))}
          </select>
        </div>

        {notice && <p className="timer-notice" role="status">{notice}</p>}

        <div className="timer-actions">
          <button className="btn-pill btn-solid" disabled={!selectedTask || saving} onClick={toggle}>
            {running ? "Pause" : "Start"}
          </button>

          <button className="btn-pill btn-outline" disabled={saving} onClick={resetTimer}>
            Reset
          </button>
        </div>

        <button className="btn-pill btn-outline timer-complete" disabled={!hasElapsed || saving} onClick={finishEarly}>
          Finish early &amp; save time
        </button>
        <p className="field-hint">Early sessions are counted in whole minutes, rounded up.</p>
      </div>
    </section>
  );
}

export default Timer;
