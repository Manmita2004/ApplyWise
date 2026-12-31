import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listApplications } from "../api/applications.js";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status) params.set("status", status);

      try {
        const data = await listApplications(
          params.toString() ? `?${params.toString()}` : "",
        );
        setApplications(data.applications);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [search, status]);

  return (
    <main className="app-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">APPLYWISE</p>
          <h1>Applications</h1>
        </div>
        <Link className="primary-link" to="/applications/new">
          Add application
        </Link>
      </header>

      <div className="filters">
        <label>
          <span>Search</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Company or role"
          />
        </label>
        <label>
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {["Wishlist", "Applied", "Interview", "Offer", "Rejected"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p className="state-message">Loading applications…</p>}
      {!loading && error && <p className="form-error" role="alert">{error}</p>}
      {!loading && !error && applications.length === 0 && (
        <section className="empty-state">
          <h2>No applications yet</h2>
          <p>Add your first application to start tracking it.</p>
          <Link className="primary-link" to="/applications/new">Add application</Link>
        </section>
      )}
      {!loading && !error && applications.length > 0 && (
        <section className="application-list" aria-label="Applications">
          {applications.map((application) => (
            <Link
              className="application-card"
              to={`/applications/${application._id}`}
              key={application._id}
            >
              <div>
                <h2>{application.company}</h2>
                <p>{application.role}</p>
              </div>
              <span className={`status status-${application.status.toLowerCase()}`}>
                {application.status}
              </span>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}
