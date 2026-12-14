// One place for every backend call. Field names match the backend exactly:
//   task:    { id, title, quadrant, is_done, due_date, created_at }
//   session: { id, task_id, duration_minutes, completed_at }
//   quadrant is one of: do_first | schedule | quick_wins | eliminate
const BASE = import.meta.env?.VITE_API_URL ?? "";
const TOKEN_KEY = "studious_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Turn FastAPI validation and HTTP responses into messages the forms can show.
function errorMessage(data) {
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) {
    const field = detail[0].loc?.at(-1);
    return `${field}: ${detail[0].msg.replace(/^Value error, /, "")}`;
  }
  return null;
}

// Attach the signed-in token in one place and keep API errors consistent.
async function request(path, { method = "GET", body, headers: extraHeaders = {} } = {}) {
  const headers = { ...extraHeaders };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Is the backend running?");
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, errorMessage(data) ?? `Request failed (${res.status})`);
  return data;
}

// auth: each returns { access_token, token_type, user: { id, name, email } }
export const signup = (name, email, password) => request("/auth/signup", { method: "POST", body: { name, email, password } });
export const login = (email, password) => request("/auth/login", { method: "POST", body: { email, password } });
export const me = () => request("/auth/me");

// tasks
export const listTasks = () => request("/tasks");
export const createTask = (task) => request("/tasks", { method: "POST", body: task });
export const updateTask = (id, patch) => request(`/tasks/${id}`, { method: "PATCH", body: patch });
export const deleteTask = (id) => request(`/tasks/${id}`, { method: "DELETE" });

// pomodoro sessions
export const listSessions = () => request("/sessions");
export const createSession = (session) => request("/sessions", { method: "POST", body: session });
export const listAdminUsers = (adminKey) => request("/admin/users", {
  headers: { "X-Admin-Key": adminKey },
});
