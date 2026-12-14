import { useState } from "react";
import * as api from "../api";

function AdminPage({ onUnauthorized }) {
  const [adminKey, setAdminKey] = useState("");
  const [users, setUsers] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Ask for the key only when needed; it is never kept in browser storage.
  async function loadUsers(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      setUsers(await api.listAdminUsers(adminKey));
      setAdminKey("");
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      if (err.status === 403) setError("That admin key is not valid.");
      else if (err.status === 503) setError("Admin access is not configured on the server yet.");
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <h2 className="section-pill">Admin</h2>

      <section className="card admin-card">
        <p>Enter the private admin key configured on the server to view registered accounts.</p>

        <form className="admin-key-form" onSubmit={loadUsers}>
          <label className="field-group admin-key-field" htmlFor="admin-key">
            Admin key
            <input
              id="admin-key"
              className="text-input"
              type="password"
              autoComplete="off"
              value={adminKey}
              onChange={(event) => setAdminKey(event.target.value)}
              required
            />
          </label>

          <button className="btn-pill btn-solid" type="submit" disabled={loading}>
            {loading ? "Loading…" : "View users"}
          </button>
        </form>

        <p className="field-hint">The key is cleared after a successful request and is not saved in browser storage.</p>
        {error && <p className="form-error" role="alert">{error}</p>}

        {/* The server returns only the account details this table needs. */}
        {users !== null && (
          <div className="admin-users">
            <h3>Registered users ({users.length})</h3>
            {users.length === 0 ? (
              <p>No registered users yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-users-table">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Email</th>
                      <th scope="col">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.email}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>
                          <time dateTime={user.created_at}>
                            {new Date(user.created_at).toLocaleString()}
                          </time>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminPage;
