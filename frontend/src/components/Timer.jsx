import { useState, useEffect, useCallback } from "react";

const FOCUS_MINUTES = 25;
const BREAK_SECONDS = 5 * 60;
// "Demo" runs a 10-second session so a live demo can show a session being saved.
// It is saved as a normal 25-minute session.
const LENGTHS = {
  focus: { label: "25 min", seconds: FOCUS_MINUTES * 60 },
  demo: { label: "10 sec (demo)", seconds: 10 },
};

function Timer({ tasks, onSessionComplete }) {
  const [mode, setMode] = useState("focus");
  const [length, setLength] = useState("focus");
  const [seconds, setSeconds] = useState(LENGTHS.focus.seconds);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedTask, setSelectedTask] = useState("");
  const [notice, setNotice] = useState("");

  const total = mode === "break" ? BREAK_SECONDS : LENGTHS[length].seconds;
  const untouched = seconds === total;
  const elapsedSeconds = total - seconds;
  const hasElapsed = elapsedSeconds > 0;

  // Focus time is recorded; breaks only run the countdown and stay out of Stats.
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
    if (seconds !== 0 || !running) return;

    if (mode === "break") {
      setRunning(false);
      setNotice("Break finished. Ready to focus?");
      setSeconds(total);
      return;
    }

    saveSession(FOCUS_MINUTES);
  }, [seconds, running, mode, total, saveSession]);

  function finishEarly() {
    if (mode !== "focus" || !hasElapsed) return;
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
    setNotice("");
  }

  function changeMode(next) {
    setMode(next);
    setRunning(false);
    setSeconds(next === "break" ? BREAK_SECONDS : LENGTHS[length].seconds);
    setNotice("");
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

            <div className="timer-session">{mode === "break" ? "Break" : "Focus Session"}</div>
          </div>
        </div>

        <div className="timer-modes" role="group" aria-label="Timer mode">
          <button
            className={`timer-mode-btn ${mode === "focus" ? "is-active" : ""}`}
            aria-pressed={mode === "focus"}
            disabled={saving || running || (mode === "focus" && !untouched)}
            onClick={() => changeMode("focus")}
          >
            Focus
          </button>
          <button
            className={`timer-mode-btn ${mode === "break" ? "is-active" : ""}`}
            aria-pressed={mode === "break"}
            disabled={saving || running || (mode === "focus" && !untouched)}
            onClick={() => changeMode("break")}
          >
            5 min break
          </button>
        </div>

        {mode === "focus" ? (
          <>
            <div className="field-group">
              <label className="field-label" htmlFor="timer-task">Select Task</label>

              <select
                id="timer-task"
                className="select-input"
                value={selectedTask}
                disabled={running || !untouched || saving}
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
                disabled={running || !untouched || saving}
                onChange={(e) => changeLength(e.target.value)}
              >
                {Object.entries(LENGTHS).map(([key, option]) => (
                  <option key={key} value={key}>{option.label}</option>
                ))}
              </select>
            </div>
          </>
        ) : (
          <p className="field-hint break-hint">Take a 5-minute break. Breaks aren’t included in study stats.</p>
        )}

        {notice && <p className="timer-notice" role="status">{notice}</p>}

        <div className="timer-actions">
          <button className="btn-pill btn-solid" disabled={(mode === "focus" && !selectedTask) || saving} onClick={toggle}>
            {running ? "Pause" : "Start"}
          </button>

          <button className="btn-pill btn-outline" disabled={saving} onClick={resetTimer}>
            Reset
          </button>
        </div>

        {mode === "focus" && (
          <>
            <button className="btn-pill btn-outline timer-complete" disabled={!hasElapsed || saving} onClick={finishEarly}>
              Finish early &amp; save time
            </button>
            <p className="field-hint">Early sessions are counted in whole minutes, rounded up.</p>
          </>
        )}
      </div>
    </section>
  );
}

export default Timer;
