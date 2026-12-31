async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: "include",
    ...options,
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const error = new Error(data.error || "Request failed.");
    error.details = data.details;
    throw error;
  }
  return data;
}

export const listApplications = (params = "") =>
  request(`/api/applications${params}`);

export const getApplication = (id) =>
  request(`/api/applications/${id}`);

export const createApplication = (body) =>
  request("/api/applications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const updateApplication = (id, body) =>
  request(`/api/applications/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const deleteApplication = (id) =>
  request(`/api/applications/${id}`, { method: "DELETE" });
