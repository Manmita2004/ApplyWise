import React from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { logout as logoutRequest } from "./api/auth.js";
import { listApplications } from "./api/applications.js";
import { useAuth } from "./context/AuthContext.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import ApplicationsPage from "./pages/ApplicationsPage.jsx";
import ApplicationFormPage from "./pages/ApplicationFormPage.jsx";

function Dashboard() {
  const { user, setUser } = useAuth();
  const [applications, setApplications] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const now = new Date();
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const upcomingInterviews = applications
    .flatMap((application) =>
      (application.interviews || [])
        .filter((interview) => interview.date && new Date(interview.date) >= now)
        .map((interview) => ({ ...interview, application })),
    )
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);
  const dueFollowUps = applications
    .filter(
      (application) =>
        application.nextFollowUp &&
        new Date(application.nextFollowUp) <= endOfToday,
    )
    .sort((a, b) => new Date(a.nextFollowUp) - new Date(b.nextFollowUp))
    .slice(0, 5);

  React.useEffect(() => {
    listApplications()
      .then((data) => setApplications(data.applications))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    await logoutRequest();
    setUser(null);
  }

  return (
    <main className="welcome">
      <p className="eyebrow">YOUR JOB SEARCH, IN ONE PLACE</p>
      <h1>Welcome, {user?.name || "job seeker"}.</h1>
      <p className="intro">
        Keep applications, interviews, and follow-ups organized as you work
        toward your next opportunity.
      </p>
      {loading && <p className="state-message">Loading your dashboard…</p>}
      {!loading && error && <p className="form-error" role="alert">{error}</p>}
      {!loading && !error && (
        <section className="dashboard-summary" aria-label="Application summary">
          {["Wishlist", "Applied", "Interview", "Offer", "Rejected"].map((status) => (
            <div className="summary-card" key={status}>
              <strong>
                {applications.filter((application) => application.status === status).length}
              </strong>
              <span>{status}</span>
            </div>
          ))}
        </section>
      )}
      {!loading && !error && (
        <div className="dashboard-agenda">
          <section aria-labelledby="upcoming-interviews-title">
            <h2 id="upcoming-interviews-title">Upcoming interviews</h2>
            {upcomingInterviews.length === 0 ? (
              <p className="muted">No upcoming interviews.</p>
            ) : (
              <ul className="agenda-list">
                {upcomingInterviews.map((interview) => (
                  <li key={interview._id}>
                    <strong>{interview.application.company}</strong>
                    <span>{interview.application.role} · {interview.type || "Interview"}</span>
                    <time dateTime={new Date(interview.date).toISOString()}>
                      {new Date(interview.date).toLocaleDateString()}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="due-follow-ups-title">
            <h2 id="due-follow-ups-title">Follow-ups due</h2>
            {dueFollowUps.length === 0 ? (
              <p className="muted">No follow-ups due.</p>
            ) : (
              <ul className="agenda-list">
                {dueFollowUps.map((application) => (
                  <li key={application._id}>
                    <strong>{application.company}</strong>
                    <span>{application.role}</span>
                    <time dateTime={new Date(application.nextFollowUp).toISOString()}>
                      {new Date(application.nextFollowUp).toLocaleDateString()}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
      <button className="secondary-button" type="button" onClick={logout}>
        Sign out
      </button>
      <Link className="primary-link" to="/applications">View applications</Link>
    </main>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <main className="welcome">Loading…</main>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user, loading, error } = useAuth();

  if (loading) return <main className="welcome">Loading…</main>;
  if (error) {
    return (
      <main className="welcome">
        <p className="form-error" role="alert">{error}</p>
        <button
          className="secondary-button"
          type="button"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/applications"
          element={
            <ProtectedRoute>
              <ApplicationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/applications/new"
          element={
            <ProtectedRoute>
              <ApplicationFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/applications/:id"
          element={
            <ProtectedRoute>
              <ApplicationFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/" replace /> : <AuthPage mode="register" />}
        />
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <AuthPage mode="login" />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
