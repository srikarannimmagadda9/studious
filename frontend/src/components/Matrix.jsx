import { useState } from "react";

// ids match the backend's Quadrant enum exactly
const quadrants = [
  { id: "do_first", title: "Do First" },
  { id: "schedule", title: "Schedule" },
  { id: "quick_wins", title: "Quick Wins" },
  { id: "eliminate", title: "Eliminate" },
];

function formatDue(due) {
  // due is "YYYY-MM-DD"; parse as local time so it never shifts a day
  return new Date(`${due}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function Matrix({ tasks, onAddTask, onUpdateTask, onDeleteTask }) {
  const [newTitle, setNewTitle] = useState("");
  const [newDue, setNewDue] = useState("");
  const [activeQuadrant, setActiveQuadrant] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);

  // The parent handles API calls; these actions pass it the user's edits.
  async function addTask(quadrant) {
    const title = newTitle.trim();
    if (!title) return;

    await onAddTask(title, quadrant, newDue || null);

    setNewTitle("");
    setNewDue("");
    setActiveQuadrant(null);
  }

  function editTask(task) {
    const title = prompt("Edit task:", task.title);
    if (title && title.trim()) onUpdateTask(task.id, { title: title.trim() });
    setActiveMenu(null);
  }

  function moveTask(id, quadrant) {
    onUpdateTask(id, { quadrant });
    setActiveMenu(null);
  }

  function deleteTask(id) {
    onDeleteTask(id);
    setActiveMenu(null);
  }

  // Each quadrant filters the shared task list and provides the same task controls.
  function renderQuadrant(quadrant) {
    return (
      <div className="quadrant">
        <h3 className="quadrant-title">{quadrant.title}</h3>

        <ul className="task-list">
          {tasks
            .filter((task) => task.quadrant === quadrant.id)
            .map((task) => (
              <li key={task.id} className={`task-row ${task.is_done ? "is-done" : ""}`}>
                <button
                  aria-label={`Mark "${task.title}" ${task.is_done ? "not done" : "done"}`}
                  aria-pressed={task.is_done}
                  onClick={() => onUpdateTask(task.id, { is_done: !task.is_done })}
                >
                  <span className="task-check-circle">{task.is_done ? "✓" : ""}</span>
                </button>

                <span className="task-name">{task.title}</span>

                {task.due_date && <span className="due-chip">{formatDue(task.due_date)}</span>}

                <div className="task-menu-wrap">
                  <button
                    aria-label={`Options for "${task.title}"`}
                    onClick={() => setActiveMenu(activeMenu === task.id ? null : task.id)}
                  >
                    ⋮
                  </button>

                  <div className={`task-popover ${activeMenu === task.id ? "is-open" : ""}`}>
                    <button className="popover-item" onClick={() => editTask(task)}>
                      Edit
                    </button>

                    {quadrants
                      .filter((q) => q.id !== task.quadrant)
                      .map((q) => (
                        <button key={q.id} className="popover-item" onClick={() => moveTask(task.id, q.id)}>
                          Move to {q.title}
                        </button>
                      ))}

                    <button className="popover-item" onClick={() => deleteTask(task.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
        </ul>

        <button
          className="add-task-btn"
          onClick={() => {
            setNewTitle("");
            setNewDue("");
            setActiveQuadrant(quadrant.id);
          }}
        >
          + Add Task
        </button>

        {activeQuadrant === quadrant.id && (
          <form
            className="add-task-form is-open"
            onSubmit={(e) => {
              e.preventDefault();
              addTask(quadrant.id);
            }}
          >
            <input
              className="add-task-input"
              placeholder="New task"
              aria-label="New task title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              autoFocus
            />
            <input
              className="add-task-input"
              type="date"
              aria-label="Due date (optional)"
              value={newDue}
              onChange={(e) => setNewDue(e.target.value)}
            />
            <button type="submit">Add</button>
          </form>
        )}
      </div>
    );
  }

  return (
    <section className="section-block">
      <h2 className="section-pill">Eisenhower Matrix</h2>

      <div className="card">
        <div className="matrix-shell">
          <div></div>
          <div className="matrix-col-label">Urgent</div>
          <div className="matrix-col-label">Not Urgent</div>

          <div className="matrix-row-label">Important</div>
          {renderQuadrant(quadrants[0])}
          {renderQuadrant(quadrants[1])}

          <div className="matrix-row-label">Not Important</div>
          {renderQuadrant(quadrants[2])}
          {renderQuadrant(quadrants[3])}
        </div>
      </div>
    </section>
  );
}

export default Matrix;
