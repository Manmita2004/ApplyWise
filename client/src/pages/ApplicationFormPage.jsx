import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createApplication,
  getApplication,
  updateApplication,
  deleteApplication,
} from "../api/applications.js";

const blankForm = {
  company: "",
  role: "",
  location: "",
  jobUrl: "",
  status: "Wishlist",
  appliedAt: "",
  nextFollowUp: "",
  notes: "",
  interviews: [],
};

function toInputDate(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

export default function ApplicationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState(blankForm);
  const [loading, setLoading] = useState(editing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [details, setDetails] = useState({});

  useEffect(() => {
    if (!editing) return;
    getApplication(id)
      .then(({ application }) =>
        setForm({
          company: application.company || "",
          role: application.role || "",
          location: application.location || "",
          jobUrl: application.jobUrl || "",
          status: application.status || "Wishlist",
          appliedAt: toInputDate(application.appliedAt),
          nextFollowUp: toInputDate(application.nextFollowUp),
          notes: application.notes || "",
          interviews: (application.interviews || []).map((interview) => ({
            date: toInputDate(interview.date),
            type: interview.type || "",
            notes: interview.notes || "",
            outcome: interview.outcome || "",
          })),
        }),
      )
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [editing, id]);

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function updateInterview(index, field, value) {
    setForm((current) => ({
      ...current,
      interviews: current.interviews.map((interview, interviewIndex) =>
        interviewIndex === index ? { ...interview, [field]: value } : interview,
      ),
    }));
  }

  function addInterview() {
    setForm((current) => ({
      ...current,
      interviews: [
        ...current.interviews,
        { date: "", type: "", notes: "", outcome: "" },
      ],
    }));
  }

  function removeInterview(index) {
    setForm((current) => ({
      ...current,
      interviews: current.interviews.filter((_, interviewIndex) => interviewIndex !== index),
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setDetails({});
    try {
      if (editing) {
        await updateApplication(id, form);
      } else {
        await createApplication(form);
      }
      navigate("/applications");
    } catch (requestError) {
      setError(requestError.message);
      setDetails(requestError.details || {});
    } finally {
      setSubmitting(false);
    }
  }

  async function removeApplication() {
    if (!window.confirm("Delete this application?")) return;
    try {
      await deleteApplication(id);
      navigate("/applications");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <main className="app-page"><p>Loading application…</p></main>;

  return (
    <main className="app-page form-page">
      <Link className="back-link" to="/applications">← Back to applications</Link>
      <h1>{editing ? "Edit application" : "Add application"}</h1>
      <form className="application-form" onSubmit={submit}>
        {[
          ["company", "Company", "text"],
          ["role", "Role", "text"],
          ["location", "Location", "text"],
          ["jobUrl", "Job URL", "url"],
        ].map(([name, label, type]) => (
          <label className="field" key={name}>
            <span>{label}</span>
            <input
              name={name}
              type={type}
              value={form[name]}
              onChange={updateField}
              maxLength={name === "company" || name === "role" ? 120 : undefined}
              required={name === "company" || name === "role"}
            />
            {details[name] && <small className="field-error">{details[name]}</small>}
          </label>
        ))}
        <label className="field">
          <span>Status</span>
          <select name="status" value={form.status} onChange={updateField}>
            {["Wishlist", "Applied", "Interview", "Offer", "Rejected"].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Applied date</span>
          <input name="appliedAt" type="date" value={form.appliedAt} onChange={updateField} />
        </label>
        <label className="field">
          <span>Next follow-up</span>
          <input name="nextFollowUp" type="date" value={form.nextFollowUp} onChange={updateField} />
        </label>
        <label className="field">
          <span>Notes</span>
          <textarea name="notes" value={form.notes} onChange={updateField} rows="5" />
        </label>
        <section className="interview-section">
          <div className="interview-heading">
            <h2>Interviews</h2>
            <button className="secondary-button" type="button" onClick={addInterview}>
              Add interview
            </button>
          </div>
          {form.interviews.length === 0 && (
            <p className="muted">No interviews recorded.</p>
          )}
          {form.interviews.map((interview, index) => (
            <div className="interview-card" key={index}>
              <label className="field">
                <span>Date</span>
                <input
                  type="date"
                  value={interview.date}
                  onChange={(event) => updateInterview(index, "date", event.target.value)}
                />
              </label>
              <label className="field">
                <span>Type</span>
                <input
                  value={interview.type}
                  onChange={(event) => updateInterview(index, "type", event.target.value)}
                  placeholder="Phone, technical, panel..."
                />
              </label>
              <label className="field">
                <span>Notes</span>
                <textarea
                  value={interview.notes}
                  onChange={(event) => updateInterview(index, "notes", event.target.value)}
                  rows="3"
                />
              </label>
              <label className="field">
                <span>Outcome</span>
                <input
                  value={interview.outcome}
                  onChange={(event) => updateInterview(index, "outcome", event.target.value)}
                  placeholder="Pending, passed, rejected..."
                />
              </label>
              <button
                className="danger-button"
                type="button"
                onClick={() => removeInterview(index)}
              >
                Remove interview
              </button>
            </div>
          ))}
        </section>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Saving…" : editing ? "Save changes" : "Add application"}
          </button>
          {editing && (
            <button className="danger-button" type="button" onClick={removeApplication}>
              Delete
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
